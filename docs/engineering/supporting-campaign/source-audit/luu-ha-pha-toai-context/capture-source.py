"""Replay exact working-PDF source spans without rewriting historical evidence."""
import argparse
from hashlib import sha256
from pathlib import Path
import json
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[4]
def verify(pdf):
 raw=Path(pdf).read_bytes()
 if sha256(raw).hexdigest()!='941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458':raise ValueError('PDF_HASH_MISMATCH')
 import pypdf
 if pypdf.__version__!='6.10.0':raise ValueError('EXTRACTOR_VERSION')
 reader=pypdf.PdfReader(pdf)
 if len(reader.pages)!=277:raise ValueError('PDF_PAGE_COUNT')
 data=json.loads((HERE/'sources.json').read_text(encoding='utf8'))
 for source in data['sources'].values():
  lines=reader.pages[source['originalPdfPage1Based']-1].extract_text().replace('\r\n','\n').split('\n');lo,hi=source['originalPhysicalLines']
  span='\n'.join(lines[lo-1:hi]);captured=(ROOT/source['path']).read_text(encoding='utf8').replace('\r\n','\n')
  if span!=captured or sha256(span.encode()).hexdigest()!=source['fileLfSha256']:raise ValueError('COMPLETE_SOURCE_SPAN_MISMATCH:'+source['section'])
  nxt=source['nextHeading'];line=reader.pages[nxt['pdfPage1Based']-1].extract_text().split('\n')[nxt['physicalLine']-1]
  if not line.startswith(nxt['prefix']):raise ValueError('NEXT_HEADING_MISMATCH:'+source['section'])
 return {'exactPdfReplay':'PASS','completeSections':2,'sectionBoundaries':2,'historicalBytesWritten':0,'sourceAuthentication':'UNRESOLVED','rights':'UNRESOLVED'}
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--pdf',required=True);args=parser.parse_args();print(json.dumps(verify(args.pdf)))
