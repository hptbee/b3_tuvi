"""Optional network/container replay; never refreshes source pins or expected placements.
Usage: python verify-sources.py --scratch /tmp/o-source-replay
Requires pypdf (used only for the T1 text-layer check). Volatile HTML may legitimately
fail its recorded container hash; investigate rather than silently replacing it.
"""
import argparse,hashlib,json,urllib.request
from pathlib import Path
p=Path(__file__).resolve().parent
args=argparse.ArgumentParser();args.add_argument('--scratch',required=True);a=args.parse_args();out=Path(a.scratch);out.mkdir(parents=True,exist_ok=True)
sources=json.loads((p/'sources.json').read_text())
for s in sources:
 req=urllib.request.Request(s['url'],headers={'User-Agent':'B3-research-source-replay/1.0'})
 with urllib.request.urlopen(req,timeout=40) as r:b=r.read()
 (out/s['id']).write_bytes(b)
 assert hashlib.sha256(b).hexdigest()==s['containerSha256'],s['id']+': container changed; no automatic re-pin'
 if s['id'].startswith('WS'):
  t=b.decode();assert '{{Header2' in t and '紫微' in t
  for term,count in s['searchTerms'].items():assert t.count(term)==count
 if s['id']=='T1':
  from pypdf import PdfReader
  import io
  t=PdfReader(io.BytesIO(b)).pages[15].extract_text()
  assert 'Cung Dậu Tuất Mùi Thìn Tỵ Ngọ Thân Mão Hợi Dần' in t
  assert 'Sinh năm Đinh Tý an Lưu Hà ở cung Thìn.' in t
 print(s['id'],'container hash MATCH')
