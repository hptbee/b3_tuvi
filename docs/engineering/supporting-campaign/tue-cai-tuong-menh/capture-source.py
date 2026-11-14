"""Verify exact external PDF spans and adjacent headings. No historical/source writes."""
import argparse
from hashlib import sha256
from pathlib import Path
import json
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
def verify(pdf):
 raw=Path(pdf).read_bytes()
 if sha256(raw).hexdigest()!='941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458':raise ValueError('PDF_HASH_MISMATCH')
 import pypdf
 if pypdf.__version__!='6.10.0':raise ValueError('EXTRACTOR_VERSION')
 reader=pypdf.PdfReader(pdf)
 if len(reader.pages)!=277:raise ValueError('PDF_PAGE_COUNT')
 sources=json.loads((HERE/'sources.json').read_text(encoding='utf8'))
 for source in sources['sources'].values():
  lines=reader.pages[source['originalPdfPage1Based']-1].extract_text().replace('\r\n','\n').split('\n');lo,hi=source['originalPhysicalLines']
  span='\n'.join(lines[lo-1:hi]);text=(ROOT/source['path']).read_text(encoding='utf8').replace('\r\n','\n')
  if span!=text or sha256(span.encode()).hexdigest()!=source['fileLfSha256']:raise ValueError('COMPLETE_SOURCE_SPAN_MISMATCH:'+source['section'])
 for section in sources['sectionBoundaries']:
  nxt=section['nextHeading'];line=reader.pages[nxt['pdfPage1Based']-1].extract_text().split('\n')[nxt['physicalLine']-1]
  if not line.startswith(nxt['prefix']):raise ValueError('NEXT_HEADING_MISMATCH:'+section['section'])
 return {'exactPdfReplay':'PASS','completeSections':3,'sectionBoundaries':3,'historicalBytesWritten':0,'sourceAuthentication':'UNRESOLVED','rights':'UNRESOLVED'}
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--pdf',required=True);args=parser.parse_args();print(json.dumps(verify(args.pdf)))
