"""Regenerate the T1 (Tan Bien) pypdf text layer from the hash-pinned PDF and compare hashes.

Usage: python -I regenerate-t1-text-layer.py <path to tanbien.pdf> [<output path>]

Reads only the given PDF. Writes the text layer only when an output path is given, and only
outside the repository (the text is copyrighted; do not commit it). Prints the sha256 values.
Expected: PDF 941b1045...b4458, text layer 7f1b3195...b024 (pypdf 6.20.0, Python 3.10.0).
"""
import hashlib
import os
import sys

import pypdf

PDF_SHA256 = "941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458"
TEXT_SHA256 = "7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024"


def main():
    pdf_path = sys.argv[1]
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()
    pdf_sha = hashlib.sha256(pdf_bytes).hexdigest()
    reader = pypdf.PdfReader(pdf_path)
    text = "\n".join(
        "=====PAGE %d=====\n%s" % (i + 1, page.extract_text()) for i, page in enumerate(reader.pages)
    )
    # The scratch copy was written in Windows text mode: every LF became CRLF.
    data = text.replace("\r\n", "\n").replace("\n", "\r\n").encode("utf-8")
    text_sha = hashlib.sha256(data).hexdigest()
    print("pypdf", pypdf.__version__, "pages", len(reader.pages))
    print("pdf ", pdf_sha, "OK" if pdf_sha == PDF_SHA256 else "MISMATCH")
    print("text", text_sha, "OK" if text_sha == TEXT_SHA256 else "MISMATCH")
    if len(sys.argv) > 2:
        repo_root = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
        out = os.path.realpath(sys.argv[2])
        if os.path.normcase(out) == os.path.normcase(repo_root) or os.path.normcase(out).startswith(os.path.normcase(repo_root) + os.sep):
            print("refused: output path is inside the repository (%s); the T1 text is copyrighted" % repo_root)
            return 2
        with open(out, "wb") as f:
            f.write(data)
    return 0 if (pdf_sha == PDF_SHA256 and text_sha == TEXT_SHA256) else 1


if __name__ == "__main__":
    sys.exit(main())
