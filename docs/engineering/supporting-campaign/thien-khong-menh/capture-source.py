"""Compare the exact external PDF with retained spans; never writes source files."""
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
 span='\n'.join(reader.pages[43].extract_text().replace('\r\n','\n').split('\n')[4:19])
 expected=(HERE/'evidence/t1-section-3.36.txt').read_text(encoding='utf8').replace('\r\n','\n')
 if span!=expected:raise ValueError('DAO_HONG_COMPLETE_SPAN_MISMATCH')
 if sha256(span.encode()).hexdigest()!=sources['sources']['T1-DAO-HONG-CONTEXT']['fileLfSha256']:raise ValueError('DAO_HONG_SPAN_HASH')
 original='\n'.join(reader.pages[39].extract_text().replace('\r\n','\n').split('\n')[13:17])
 retained=sources['sources']['T1-KHONG']['retainedLegacyCapture']
 if sha256(original.encode()).hexdigest()!=retained['originalPdfPhysicalSpanLfSha256']:raise ValueError('KHONG_ORIGINAL_PDF_SPAN_HASH')
 legacy='\n'.join(line.rstrip(' ')for line in original.split('\n'))+'\n'
 text=(ROOT/sources['sources']['T1-KHONG']['path']).read_text(encoding='utf8').replace('\r\n','\n')
 if legacy!=text:raise ValueError('KHONG_LEGACY_CAPTURE_MISMATCH')
 return {'exactPdfReplay':'PASS','newCompleteSections':1,'retainedLegacySectionsCompared':1,'historicalBytesWritten':0,'sourceAuthentication':'UNRESOLVED','rights':'UNRESOLVED'}

if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--pdf',required=True);args=parser.parse_args()
 print(json.dumps(verify(args.pdf)))
