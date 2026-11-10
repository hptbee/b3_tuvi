import hashlib,json,sys
from pathlib import Path
import pypdf
root=Path(__file__).resolve().parent
pdf=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(pdf).hexdigest()=='941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
assert pypdf.__version__=='6.10.0'
r=pypdf.PdfReader(sys.argv[1])
for name,page,start,end,digest in [('chapter.txt',208,'14. THÊ THIẾP (PHU QUÂN)','14.1. Tử Vi','1ac9ce129b2cb6f10415a99256804509cf758dd843faffe82b2f4c701319c182'),('section.txt',214,'14.26. Phục Binh','14.28. Quang, Qúy','79253f4701c3da84df30efec6e974e647a1cfe489e1d2f425e0e7f3c428e8499')]:
 text=r.pages[page-1].extract_text().replace('\r\n','\n'); raw=(text[text.index(start):text.index(end)].strip()+'\n').encode()
 assert hashlib.sha256(raw).hexdigest()==digest and raw==(root/'evidence'/name).read_bytes()
candidate=(root/'candidates.authored.json').read_bytes(); assert hashlib.sha256(candidate).hexdigest()=='d7317882e0d57f47e6164fb2d28db371e483e39aa358d2e883d28d87b80fec62'
x=json.loads(candidate); assert x['schema']=='b3.supporting-contextual-source-note/1' and len(x['records'])==1; assert x['scope']=='PRIVATE_SOURCE_RESEARCH_NOT_RUNTIME'
r=x['records'][0]; assert r['publication']=='WITHHELD_PRIVATE_NOT_CANONICAL' and r['applicability']=='UNRESOLVED' and r['editorialReview']=='REVIEW_NOT_PERFORMED'
assert r['predicateProposal']['children'][1]['kind']=='SOURCE_CONTEXT_UNRESOLVED'
print('Source captures and private unresolved proposal verified; no applicability or release asserted.')
