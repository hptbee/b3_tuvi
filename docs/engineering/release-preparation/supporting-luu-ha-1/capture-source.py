#!/usr/bin/env python3
"""Reproduce bounded passages from the hash-pinned working PDF, never authenticate it."""
import argparse,hashlib,pathlib
import pypdf
PDF_SHA='941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
p=argparse.ArgumentParser();p.add_argument('pdf');p.add_argument('--write',action='store_true');a=p.parse_args()
raw=pathlib.Path(a.pdf).read_bytes()
if hashlib.sha256(raw).hexdigest()!=PDF_SHA:raise SystemExit('PDF_HASH_MISMATCH')
if pypdf.__version__!='6.10.0':raise SystemExit('REQUIRE_PYPDF_6_10_0')
page=pypdf.PdfReader(a.pdf).pages[45].extract_text().replace('\r\n','\n')
for name,start,end in [('luu-ha.txt','3.54.','3.55.'),('pha-toai-context.txt','3.55.','3.56.')]:
 text=page[page.index(start):page.index(end)].strip()+'\n'
 target=pathlib.Path(__file__).parent/'evidence'/name
 if a.write:target.write_text(text,encoding='utf-8',newline='\n')
 elif target.read_bytes()!=text.encode():raise SystemExit('CAPTURE_MISMATCH:'+name)
 print(name,hashlib.sha256(text.encode()).hexdigest())
