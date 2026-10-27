"""Optional external artifact replay; offline spans remain mandatory in validate.mjs."""
from pathlib import Path
from pypdf import PdfReader
from html import unescape
import re,sys,json,hashlib
here=Path(__file__).resolve().parent
r=json.loads((here/'evidence/acquisition.json').read_text())
raw=Path(sys.argv[1]).read_bytes();assert len(raw)==r['pdfBytes'];assert hashlib.sha256(raw).hexdigest()==r['pdfSha256']
pdf=PdfReader(sys.argv[1])
for s in r['extracts']:
 t='\n'.join(pdf.pages[n-1].extract_text().replace('\r\n','\n') for n in s['pages']);t=t[t.index(s['start']):];t=t[:t.index(s['end'])] if s['end'] else t;t='\n'.join(x.rstrip() for x in t.strip().splitlines())+'\n';assert t==(here/'evidence'/s['file']).read_text(),s['id']
if len(sys.argv)>2:
 raw=Path(sys.argv[2]).read_bytes();assert hashlib.sha256(raw).hexdigest()==r['modernSha256'];assert len(raw)==r['modernBytes']
 text=unescape(re.sub('<[^>]+>',' ',raw.decode()))
 norm=lambda t:re.sub(r'[\s\u200b]+','',t)
 for phrase in ['卯上起子逆數之，數到當生太歲支。','安長生、沐浴、冠帶、臨官、帝旺、衰、病、死、墓、絕 、胎、養。','安博士、力士、青龍、小耗、將軍、奏書、飛廉、喜神、病符、大耗、伏兵、官府。']:
  assert norm(phrase) in norm(text),phrase
print('External artifact hashes and eleven bounded PDF captures/optional modern clauses match; no historical authentication')
