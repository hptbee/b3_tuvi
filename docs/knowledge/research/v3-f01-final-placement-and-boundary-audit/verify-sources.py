"""Replay bounded working-PDF source text, not historical authentication."""
import json,sys,hashlib
from pathlib import Path
from pypdf import PdfReader
here=Path(__file__).resolve().parent
r=json.loads((here/'evidence/acquisition.json').read_text());raw=Path(sys.argv[1]).read_bytes()
assert len(raw)==r['pdfBytes'] and hashlib.sha256(raw).hexdigest()==r['pdfSha256']
pdf=PdfReader(sys.argv[1])
for s in r['extracts']:
 t='\n'.join(pdf.pages[n-1].extract_text() for n in s['pages']);t=t[t.index(s['start']):];t=t[:t.index(s['end'])] if s['end'] else t;t='\n'.join(x.rstrip() for x in t.strip().splitlines())+'\n'
 assert t==(here/'evidence'/s['file']).read_text(),s['id']
print('Pinned working-PDF hash and10bounded captures match; cell geometry requires named visual review')
