"""Optional external PDF replay; default Node validation checks retained spans only."""
import hashlib
import json
import sys
from pathlib import Path
import pypdf
here = Path(__file__).resolve().parent
receipt = json.loads((here / 'evidence/t1-acquisition.json').read_text())
raw = Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest() == receipt['pdfSha256'], 'PDF hash mismatch'
pdf = pypdf.PdfReader(sys.argv[1])
texts = [pdf.pages[n - 1].extract_text().replace('\r\n', '\n') for n in receipt['pages']]
texts[1] = texts[1].split('5. LUẬN ĐOÁN')[0].rstrip()
text = '\n'.join('@@ PDF/printed page ' + str(n) + '\n' + t.rstrip()
                 for n, t in zip(receipt['pages'], texts)) + '\n'
text = '\n'.join(line.rstrip() for line in text.split('\n'))
assert text == (here / 'evidence/t1-annual-spans.txt').read_text(), 'PDF extraction drift'
print('Pinned T1 PDF and pp268–269 extraction match; historical authentication unclaimed')
