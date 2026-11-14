"""Replay Tan Bien 8.44 from the exact working PDF against its committed locator and hashes (no source text is committed).
--write-private additionally writes the exact text to the Git-ignored .b3/ai-review/source-context/<sha256>.txt for reviewers."""
import argparse
from hashlib import sha256
from pathlib import Path
import json
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
h=lambda s:sha256(s.encode('utf8')).hexdigest()
def page_lines(reader,page):
 return reader.pages[page-1].extract_text().replace('\r\n','\n').split('\n')
def verify(pdf,write_private=False):
 raw=Path(pdf).read_bytes()
 if sha256(raw).hexdigest()!='941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458':raise ValueError('PDF_HASH_MISMATCH')
 import pypdf
 reader=pypdf.PdfReader(pdf)
 if len(reader.pages)!=277:raise ValueError('PDF_PAGE_COUNT')
 data=json.loads((HERE/'sources.json').read_text(encoding='utf8'))
 parity=data['parityCheck'];lo,hi=parity['originalPhysicalLines']
 span='\n'.join(page_lines(reader,parity['originalPdfPage1Based'])[lo-1:hi])
 if span!=(ROOT/parity['path']).read_text(encoding='utf8').replace('\r\n','\n') or h(span)!=parity['fileLfSha256']:raise ValueError('EXTRACTOR_PARITY_MISMATCH')
 written=[]
 for source in data['sources'].values():
  lines=page_lines(reader,source['originalPdfPage1Based']);lo,hi=source['originalPhysicalLines']
  text='\n'.join(lines[lo-1:hi])
  if h(text)!=source['textLfSha256'] or len(text.split('\n'))!=source['physicalLineCount']:raise ValueError('SOURCE_SPAN_HASH_MISMATCH:'+source['section'])
  parts=text.split('\n')
  for s in source['spans'].values():
   if h('\n'.join(parts[s['startLine']-1:s['endLine']]))!=s['lfSpanSha256']:raise ValueError('SPAN_HASH_MISMATCH:'+source['section'])
  for ref in [source['nextHeading'],{**source['chapter']},{**source['printedPageLine'],'pdfPage1Based':source['originalPdfPage1Based']}]:
   if h(page_lines(reader,ref['pdfPage1Based'])[ref['physicalLine']-1])!=ref['lineLfSha256']:raise ValueError('BOUNDARY_LINE_MISMATCH:'+source['section'])
  if write_private:
   target=ROOT/source['privateRebuild'];target.parent.mkdir(parents=True,exist_ok=True)
   if target.is_symlink():raise ValueError('UNSAFE_PRIVATE_TARGET')
   target.write_bytes(text.encode('utf8'));written.append(source['privateRebuild'])
 return {'exactPdfReplay':'PASS','extractor':'pypdf'+pypdf.__version__,'extractorParity':'PASS','sections':1,'committedTextBytes':0,'privateFilesWritten':written,'sourceAuthentication':'UNRESOLVED','rights':'UNRESOLVED'}
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--pdf',required=True);parser.add_argument('--write-private',action='store_true');args=parser.parse_args();print(json.dumps(verify(args.pdf,args.write_private)))
