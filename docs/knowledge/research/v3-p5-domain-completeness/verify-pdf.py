"""Replay bounded modern-source captures; no source authentication or file writes."""
from pathlib import Path
import pypdf, json, hashlib, sys
here=Path(__file__).resolve().parent
receipt=json.loads((here/'evidence/acquisition.json').read_text())
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()==receipt['pdfSha256'], 'PDF hash mismatch'
r=pypdf.PdfReader(sys.argv[1])
def page(n):return r.pages[n-1].extract_text().replace('\r\n','\n')
spans={
'T1-DEFINITIONS':('pp5–7 §§2/3/6/7',page(5).split('2. TÌM BẢN MỆNH')[1]+'\n'+page(6).split('4. ĐỊNH GIỜ')[0]+'\n'+page(7).split('6. AN THÂN')[1].split('8. AN SAO')[0]),
'T1-ELEMENT-CYCLES':('p24 §§11.1.1–11.1.2',page(24).split('11.1.1. Tương sinh')[1].split('11.2. Thập Can')[0]),
'T1-MENH-CUC':('p31 §1.4, context §1.5',page(31).split('1.4. Bản Mệnh - Cục')[1].split('1.6. Chính tinh')[0]),
'T1-YEAR-PARITY':('p52 §4.1.2',page(52).split('4.1.2. Thứ hai')[1].split('4.1.3. Thứ ba')[0]),
'T1-BODY-CONTEXT':('pp53–55 §4.1 (body comparison/co-location/functions)',page(53)[page(53).index('- Cung Mệnh và cung Thân đều'):]+ '\n'+page(54)+'\n'+page(55).split('4.2. Ảnh hưởng')[0]),
'T1-HOUR-PARITY':('p225 §16.3.1',page(225).split('16.3.1. Giờ sinh thuộc cung an mệnh thuận lý và nghịch lý')[1].split('16.3.2. Năm sinh')[0])}
for id,(loc,t) in spans.items():
 text='\n'.join(x.rstrip() for x in t.strip().split('\n'))+'\n'
 assert text==(here/'evidence'/(id.lower()+'.txt')).read_text(), 'Source extraction drift: '+id
print('Pinned T1 PDF and six bounded section captures match; no authentication claimed')
