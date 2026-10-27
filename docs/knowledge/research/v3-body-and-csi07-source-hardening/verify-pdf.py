"""External bounded-text replay only; no writes or historical authentication."""
from pathlib import Path
from pypdf import PdfReader
import sys,json,hashlib
here=Path(__file__).resolve().parent
receipt=json.loads((here/'evidence/acquisition.json').read_text())
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()==receipt['pdfSha256'],'PDF hash'
assert len(raw)==receipt['pdfBytes'],'PDF size'
r=PdfReader(sys.argv[1])
for s in receipt['extracts']:
 t=r.pages[s['page']-1].extract_text().replace('\r\n','\n')
 t=t[t.index(s['start']):]
 if s['end']:t=t[:t.index(s['end'])]
 t='\n'.join(l.rstrip() for l in t.strip().splitlines())+'\n'
 assert t==(here/'evidence'/s['file']).read_text(),s['id']
print('Exact PDF hash and four bounded captures match; not historical-source authentication')
