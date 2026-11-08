#!/usr/bin/env python3
"""Bounded exact-heading discovery, never interpretation, identity adoption or publication."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import unicodedata
import pypdf

ROOT = Path(__file__).resolve().parents[4]
DEST = Path(__file__).parent / 'census.generated.json'
PDF_SHA256 = '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
CHAPTERS = [
 ('menh',4,52,123,'JOINT_MENH_THAN_CHAPTER_NOT_EXCLUSIVE_MENH'),
 ('phu_mau',5,124,131,'FUNCTIONAL_PALACE_CHAPTER'),
 ('phuc_duc',6,132,148,'FUNCTIONAL_PALACE_CHAPTER'),
 ('dien_trach',7,149,157,'FUNCTIONAL_PALACE_CHAPTER'),
 ('quan_loc',8,158,167,'FUNCTIONAL_PALACE_CHAPTER'),
 ('no_boc',9,168,173,'FUNCTIONAL_PALACE_CHAPTER'),
 ('thien_di',10,174,180,'FUNCTIONAL_PALACE_CHAPTER'),
 ('tat_ach',11,181,189,'FUNCTIONAL_PALACE_CHAPTER'),
 ('tai_bach',12,190,197,'FUNCTIONAL_PALACE_CHAPTER'),
 ('tu_tuc',13,198,207,'FUNCTIONAL_PALACE_CHAPTER'),
 ('phu_the',14,208,216,'FUNCTIONAL_PALACE_CHAPTER'),
 ('huynh_de',15,217,224,'FUNCTIONAL_PALACE_CHAPTER'),
]
HEADING = re.compile(r'^\s*(\d+(?:\.\d+){1,3})\.?\s+(.+?)\s*$')
STATUS = ['NO_EXPLICIT_ACCEPTED_HEADING_LOCATED_IN_THIS_EDITION','GROUP_ONLY','INDIVIDUAL_HEADING_LOCATED']

def sha(text):
 return hashlib.sha256(text.encode('utf-8')).hexdigest()

def canonical(value):
 return json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':'))

def norm(text):
 return ' '.join(unicodedata.normalize('NFC',text).casefold().split())

def identities(root=ROOT):
 # Current catalog + actually registered spelling aliases; no inferred abbreviations or historical cross-school aliases.
 program="""import{listCatalogStars}from'./backend/src/engine/starCatalog.js';
import{readSupportingInputs}from'./backend/scripts/buildStarRelease.mjs';
const input=readSupportingInputs();if(input.revisionProblem)throw Error(input.revisionProblem);
const packet=JSON.parse(input.packet),catalog=listCatalogStars();
const aliases=packet.records.flatMap(r=>(r.aliases??[]).filter(a=>a.kind==='spelling').map(a=>({name:a.name,starId:r.starId,recordId:r.recordId,evidence:a.evidence})));
process.stdout.write(JSON.stringify({catalog:catalog.map(r=>({starId:r.starId,name:r.displayName,category:r.category})),aliases}));"""
 data=json.loads(subprocess.check_output(['node','--input-type=module','-e',program],cwd=root,text=True))
 supporting=[s for s in data['catalog'] if s['category']=='phu_tinh']
 if len(supporting)!=79 or len({s['starId']for s in supporting})!=79:
  raise ValueError('CATALOG_IDENTITY_MISMATCH')
 return data

def name_index(data):
 names={}
 for row in data['catalog']:
  key=norm(row['name'])
  if key in names and names[key]!=row['starId']:raise ValueError('AMBIGUOUS_IDENTITY_ALIAS')
  names[key]=row['starId']
 for row in data['aliases']:
  key=norm(row['name'])
  if key in names and names[key]!=row['starId']:raise ValueError('AMBIGUOUS_IDENTITY_ALIAS')
  if not row['evidence']:raise ValueError('ALIAS_WITHOUT_EVIDENCE')
  names[key]=row['starId']
 return names

def classify(title,names,supporting):
 folded=norm(title)
 if folded in names:
  star=names[folded]
  return ('INDIVIDUAL',[star]) if star in supporting else ('NON_SUPPORTING',[])
 members=sorted({star for name,star in names.items() if star in supporting and re.search(r'(?<!\w)'+re.escape(name)+r'(?!\w)',folded)})
 # A generic heading mentioning "cung Phúc Đức" is a palace context, not a star heading.
 if re.match(r'^(?:nhận định|ảnh hưởng|kết hợp|các nhận định|tiên quyết|những điều)\b',folded):return ('CONTEXT',[])
 if members and (',' in folded or ' đồng cung' in folded or ' hay ' in folded):return ('GROUP',members)
 return ('UNRESOLVED_SCOPE' if members else 'UNMAPPED_OR_NON_SUPPORTING',[])

def spans(pages,start,end):
 result=[]
 for page in range(start[0],end[0]+1):
  lines=pages[page].split('\n');a=start[1] if page==start[0] else 1;b=end[1] if page==end[0] else len(lines)
  if a<=b:result.append({'pdfPage1Based':page,'startLine':a,'endLine':b,'lfSpanSha256':sha('\n'.join(lines[a-1:b]))})
 return result

def discover(pages,data,chapters=CHAPTERS):
 names=name_index(data);supporting={s['starId']for s in data['catalog'] if s['category']=='phu_tinh'}
 headings=[];contexts=[]
 for palace,number,first,last,scope in chapters:
  if any(page not in pages for page in range(first,last+1)):raise ValueError('MISSING_CHAPTER_PAGE')
  first_lines=pages[first].split('\n');roots=[(i,line)for i,line in enumerate(first_lines,1)if re.match(r'^\s*'+str(number)+r'\.\s+\S',line)]
  if len(roots)!=1:raise ValueError('CHAPTER_ROOT_IDENTITY')
  root_line,root_text=roots[0];local=[]
  for page in range(first,last+1):
   for line_no,line in enumerate(pages[page].split('\n'),1):
    match=HEADING.match(line)
    if not match or int(match[1].split('.')[0])!=number:continue
    section,title=match[1],match[2];kind,members=classify(title,names,supporting)
    local.append({'id':f'T1:{page}:{line_no}:{section}','palaceId':palace,'section':section,'title':title,
     'pdfPage1Based':page,'line':line_no,'rawHeading':line,'lfHeadingSha256':sha(line),'kind':kind,'exactSupportingIds':members,'chapterScope':scope})
  for i,row in enumerate(local):
   nxt=local[i+1]if i+1<len(local)else None
   end=(nxt['pdfPage1Based'],nxt['line']-1)if nxt else(last,len(pages[last].split('\n')))
   row['sectionSpans']=spans(pages,(row['pdfPage1Based'],row['line']),end)
   row['ancestorHeadings']=[p['id']for p in local[:i] if row['section'].startswith(p['section']+'.')]
  # Preserve all text before the first complete catalog-name-led heading. This may include
  # unnamed/abbreviated preliminary sections; it is a context pointer, never a global predicate.
  star_first=next((h for h in local if any(norm(h['title']).startswith(name)for name in names)),None)
  end=(star_first['pdfPage1Based'],star_first['line']-1)if star_first else(last,len(pages[last].split('\n')))
  contexts.append({'palaceId':palace,'sourceChapter':number,'sourceHeading':root_text.strip(),'scope':scope,
   'spans':spans(pages,(first,root_line),end),'meaning':'PRE_FIRST_FULL_NAME_HEADING_CONTEXT_REVIEW_REQUIRED_NOT_AN_EXECUTABLE_GLOBAL_CONDITION'})
  headings.extend(local)
 return headings,contexts

def precise_refs(root=ROOT):
 # Keep the existing clause-level evidence as a parallel dimension; a missing literal heading cannot erase it.
 file='docs/engineering/supporting-campaign/inventory.generated.json';report=json.loads((root/file).read_text())
 result=[]
 for claim in report['contextualClaims']:
  for star in claim['starIds']:
   for palace in claim['palaceIds']:
    result.append({'starId':star,'palaceId':palace,'file':file,'selector':{'contextualClaims.id':claim['id']},'evidenceLfSha256':[x['lfSha256']for x in claim['evidence']]})
 file='docs/engineering/supporting-campaign/contextual-sources/candidates.authored.json';packet=json.loads((root/file).read_text())
 for row in packet['records']:
  result.append({'starId':row['starId'],'palaceId':row['palaceId'],'file':file,'selector':{'records.proposalId':row['proposalId']},'evidenceLfSha256':[row['sourceEvidence']['spanLfSha256']]})
 return sorted(result,key=lambda x:(x['starId'],x['palaceId'],x['file'],canonical(x['selector'])))

def build(pages,data,precision):
 headings,contexts=discover(pages,data);catalog=[s for s in data['catalog']if s['category']=='phu_tinh'];order=[c[0]for c in CHAPTERS]
 target_headings=[h for h in headings if h['exactSupportingIds']];target_ids={h['id']for h in target_headings};located=[]
 counts={name:0 for name in STATUS}
 for star in catalog:
  for palace in order:
   relevant=[h for h in target_headings if h['palaceId']==palace and star['starId']in h['exactSupportingIds']]
   individual=[h['id']for h in relevant if h['kind']=='INDIVIDUAL'];group=[h['id']for h in relevant if h['kind']=='GROUP']
   code=2 if individual else 1 if group else 0;counts[STATUS[code]]+=1
   if relevant:located.append([star['starId'],palace,individual,group])
 return {'schema':'b3.supporting-palace-heading-census/1','authority':'SOURCE_DISCOVERY_ONLY_NOT_INTERPRETATION_IDENTITY_APPROVAL_OR_PUBLICATION',
  'source':{'url':'https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf','pdfSha256':PDF_SHA256,'pdfPages':277,'extractor':'pypdf6.10.0 PdfReader.pages[n-1].extract_text(); CRLF to LF; physical lines retained',
   'edition':'tan-bien-retypeset-277-cover-1956','sourceFamily':'ONE_VIETNAMESE_WORKING_EDITION_NOT_INDEPENDENT_TRADITIONS','imageVerification':'NOT_PERFORMED','sourceAuthentication':'UNRESOLVED','rights':'UNRESOLVED'},
  'scope':{'pdfPagesInclusive':[52,224],'chaptersInclusive':[4,15],'identityMethod':'Exact NFC/casefold/whitespace-normalized full catalog names and registered spelling aliases only; no abbreviation, diacritic repair, surname or prose inference.',
   'headingsOnly':True,'bodyMentionsSearched':False,'chapter3GeneralStarClausesIncluded':False,'temporalChaptersIncluded':False,'sourceConditionsExecutable':False},
  'statusCodes':dict(enumerate(STATUS)),'palaceOrder':order,'totals':{'catalogIdentities':len(catalog),'potentialCells':len(catalog)*len(order),**counts,
   'numericHeadingsScanned':len(headings),'individualHeadingLines':sum(h['kind']=='INDIVIDUAL'for h in headings),'groupHeadingLines':sum(h['kind']=='GROUP'for h in headings),
   'unmappedOrNonSupportingHeadingLines':sum(h['kind']in['UNMAPPED_OR_NON_SUPPORTING','NON_SUPPORTING','UNRESOLVED_SCOPE']for h in headings),
   'higherPrecisionCellsRetained':len({(x['starId'],x['palaceId'])for x in precision}),'newCanonicalRecords':0,'newEditorialReviews':0,'newReleased':0},
  'identityInputsSha256':sha(canonical(data)),'spellingAliases':data['aliases'],
  'tupleFields':{'catalogIdentities':['starId','nameVi'],'locatedCells':['starId','palaceId','individualHeadingIds','groupHeadingIds'],'pagePins':['pdfPage1Based','physicalLineCount','lfPageSha256'],'otherHeadingOutline':['headingId','title','lfHeadingSha256','kind']},
  'identityCautions':['Quan Phù/Quan Phủ remain distinct catalog IDs; a lexical heading does not independently resolve which natal ring a source intended.','Thiên Không/Địa Không are not aliases; short Không/Kiếp headings are not assigned automatically.','Hỷ/Hỉ, Riêu/Diêu, Qúy/Quý and other unregistered variants are not silently repaired.','The Mệnh/Thân source chapter stays joint; this census does not choose an exclusive Mệnh interpretation.'],
  'pagePins':[[p,len(text.split('\n')),sha(text)]for p,text in sorted(pages.items())],
  'chapterContexts':contexts,'catalogIdentities':[[r['starId'],r['name']]for r in catalog],'locatedCells':located,'headings':target_headings,
  'otherHeadingOutline':[[h['id'],h['title'],h['lfHeadingSha256'],h['kind']]for h in headings if h['id']not in target_ids],'higherPrecisionEvidence':precision,
  'limitations':['A located heading is a discovery witness, not source-fidelity approval, an applicability predicate, a reviewed interpretation or publication authority.',
   'NO_EXPLICIT_ACCEPTED_HEADING_LOCATED is bounded to the stated edition, chapter pages and exact identity method. It is not absence of body mentions, chapter3 clauses, other names or other sources.',
   'Group headings never supply individual meanings. Unmapped abbreviated headings remain visible for targeted future source/identity review.',
   'Section spans retain intervening page furniture and stop at the next parsed numeric heading; the index does not rewrite OCR, resolve typography, infer conditions or authenticate the source.',
   'Existing higher-precision structured/private clauses remain separate and are not downgraded by this heading-only census.']}


def lookup(report,star_id,palace_id):
 if star_id not in {r[0]for r in report['catalogIdentities']}or palace_id not in report['palaceOrder']:raise ValueError('LOOKUP_IDENTITY')
 found=[r for r in report['locatedCells']if r[:2]==[star_id,palace_id]]
 if len(found)>1:raise ValueError('DUPLICATE_SOURCE_CELL')
 if not found:return {'status':STATUS[0],'individual':[],'group':[]}
 row=found[0];return {'status':STATUS[2]if row[2]else STATUS[1],'individual':row[2],'group':row[3]}

def validate(report,expected_identity_data=None):
 if report.get('authority')!='SOURCE_DISCOVERY_ONLY_NOT_INTERPRETATION_IDENTITY_APPROVAL_OR_PUBLICATION':raise ValueError('FALSE_AUTHORITY_PROMOTION')
 if report['source']['pdfSha256']!=PDF_SHA256 or report['source']['extractor']!='pypdf6.10.0 PdfReader.pages[n-1].extract_text(); CRLF to LF; physical lines retained':raise ValueError('SOURCE_IDENTITY')
 if any(report['source'].get(k)!=v for k,v in {'pdfPages':277,'sourceFamily':'ONE_VIETNAMESE_WORKING_EDITION_NOT_INDEPENDENT_TRADITIONS','imageVerification':'NOT_PERFORMED','sourceAuthentication':'UNRESOLVED','rights':'UNRESOLVED'}.items()):raise ValueError('FALSE_SOURCE_AUTHORITY')
 if any(report['scope'].get(k)is not v for k,v in {'headingsOnly':True,'bodyMentionsSearched':False,'chapter3GeneralStarClausesIncluded':False,'temporalChaptersIncluded':False}.items()):raise ValueError('FALSE_SOURCE_SCOPE')
 if report['scope']['pdfPagesInclusive']!=[52,224]or report['scope']['chaptersInclusive']!=[4,15]or report['scope']['sourceConditionsExecutable']is not False:raise ValueError('FALSE_SOURCE_SCOPE')
 ids=[r[0]for r in report['catalogIdentities']];order=report['palaceOrder'];hs={h['id']:h for h in report['headings']}
 if len(ids)!=79 or len(set(ids))!=79 or order!=[c[0]for c in CHAPTERS]:raise ValueError('CENSUS_IDENTITIES')
 if expected_identity_data is not None:
  expected=[[s['starId'],s['name']]for s in expected_identity_data['catalog']if s['category']=='phu_tinh']
  if report['catalogIdentities']!=expected or report['identityInputsSha256']!=sha(canonical(expected_identity_data))or report['spellingAliases']!=expected_identity_data['aliases']:raise ValueError('CENSUS_IDENTITIES')
 if len(hs)!=len(report['headings']):raise ValueError('DUPLICATE_SOURCE_HEADING')
 if len({(r[0],r[1])for r in report['locatedCells']})!=len(report['locatedCells']):raise ValueError('DUPLICATE_SOURCE_CELL')
 other={row[0]for row in report['otherHeadingOutline']}
 if len(other)!=len(report['otherHeadingOutline'])or other&set(hs):raise ValueError('DUPLICATE_SOURCE_HEADING')
 counts=[0,0,0]
 for star in ids:
  for palace in order:
   result=lookup(report,star,palace);counts[STATUS.index(result['status'])]+=1
   for kind,refs in [('INDIVIDUAL',result['individual']),('GROUP',result['group'])]:
    for ref in refs:
     h=hs[ref]
     if h['kind']!=kind or h['palaceId']!=palace or star not in h['exactSupportingIds']:raise ValueError('CROSS_IDENTITY_SOURCE_SUBSTITUTION')
 for star,palace,individual,group in report['locatedCells']:
  if star not in ids or palace not in order or not(individual or group):raise ValueError('CROSS_IDENTITY_SOURCE_SUBSTITUTION')
 if sum(counts)!=948 or report['totals']['catalogIdentities']!=79 or report['totals']['potentialCells']!=948:raise ValueError('CENSUS_TOTAL')
 for i,name in enumerate(STATUS):
  if report['totals'][name]!=counts[i]:raise ValueError('CENSUS_TOTAL')
 if [p[0]for p in report['pagePins']]!=list(range(52,225)):raise ValueError('CHAPTER_PAGE_COVERAGE')
 for page,count,digest in report['pagePins']:
  if count<1 or not re.fullmatch('[a-f0-9]{64}',digest):raise ValueError('SOURCE_PAGE_PIN')
 page_counts={p:count for p,count,_ in report['pagePins']}
 chapters={c[0]:c for c in CHAPTERS}
 def validate_span(span,definition):
  page=span['pdfPage1Based']
  if page not in page_counts or not definition[2]<=page<=definition[3] or not 1<=span['startLine']<=span['endLine']<=page_counts[page] or not re.fullmatch('[a-f0-9]{64}',span['lfSpanSha256']):raise ValueError('SOURCE_SPAN')
 if len(report['chapterContexts'])!=12:raise ValueError('CHAPTER_CONTEXT')
 for context,definition in zip(report['chapterContexts'],CHAPTERS):
  if (context['palaceId'],context['sourceChapter'],context['scope'])!=(definition[0],definition[1],definition[4]):raise ValueError('CHAPTER_CONTEXT')
  if not context['spans']:raise ValueError('CHAPTER_CONTEXT')
  for span in context['spans']:validate_span(span,definition)
 for h in report['headings']:
  definition=chapters[h['palaceId']]
  page=h['pdfPage1Based']
  if h['id']!=f"T1:{page}:{h['line']}:{h['section']}":raise ValueError('HEADING_ID')
  if h['chapterScope']!=definition[4] or page not in page_counts or not definition[2]<=page<=definition[3] or not 1<=h['line']<=page_counts[page]:raise ValueError('CHAPTER_CONTEXT')
  if not h['sectionSpans'] or (h['sectionSpans'][0]['pdfPage1Based'],h['sectionSpans'][0]['startLine'])!=(page,h['line']):raise ValueError('SOURCE_SPAN')
  if expected_identity_data is not None:
   kind,members=classify(h['title'],name_index(expected_identity_data),set(ids))
   if kind!=h['kind']or members!=h['exactSupportingIds']:raise ValueError('HEADING_SCOPE_PROMOTION')
  if not re.fullmatch('[a-f0-9]{64}',h['lfHeadingSha256'])or sha(h['rawHeading'])!=h['lfHeadingSha256']:raise ValueError('SOURCE_HASH')
  parsed=HEADING.match(h['rawHeading'])
  if not parsed or (parsed[1],parsed[2])!=(h['section'],h['title']):raise ValueError('HEADING_SCOPE_PROMOTION')
  if any(ref not in hs and ref not in other for ref in h['ancestorHeadings']):raise ValueError('CHAPTER_CONTEXT')
  for span in h['sectionSpans']:
   validate_span(span,definition)
 for ref in report['higherPrecisionEvidence']:
  if ref['starId']not in ids or ref['palaceId']not in order or not ref['evidenceLfSha256']or any(not re.fullmatch('[a-f0-9]{64}',h)for h in ref['evidenceLfSha256']):raise ValueError('HIGHER_PRECISION_IDENTITY')
 if len({(r['starId'],r['palaceId'])for r in report['higherPrecisionEvidence']})!=report['totals']['higherPrecisionCellsRetained']:raise ValueError('HIGHER_PRECISION_TOTAL')
 for key in ['newCanonicalRecords','newEditorialReviews','newReleased']:
  if report['totals'][key]!=0:raise ValueError('FALSE_AUTHORITY_PROMOTION')
 return counts

def serialize(report):
 # Sparse matches plus one-line tuples, not a second duplicated948-row matrix or source corpus.
 compact={'catalogIdentities','locatedCells','pagePins','otherHeadingOutline'}
 fields=[]
 for key,value in report.items():
  if key in compact:
   body='[\n'+',\n'.join('    '+json.dumps(row,ensure_ascii=False,separators=(',',':'))for row in value)+'\n  ]'
  else:body=json.dumps(value,ensure_ascii=False,indent=2).replace('\n','\n  ')
  fields.append('  '+json.dumps(key)+': '+body)
 return '{\n'+',\n'.join(fields)+'\n}\n'

def read_pages(pdf):
 raw=Path(pdf).read_bytes()
 if hashlib.sha256(raw).hexdigest()!=PDF_SHA256:raise ValueError('PDF_HASH_MISMATCH')
 if pypdf.__version__!='6.10.0':raise ValueError('EXTRACTOR_VERSION_MISMATCH')
 reader=pypdf.PdfReader(pdf)
 if len(reader.pages)!=277:raise ValueError('PDF_PAGE_COUNT')
 return {p:reader.pages[p-1].extract_text().replace('\r\n','\n')for p in range(52,225)}

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--pdf');parser.add_argument('--write',action='store_true');parser.add_argument('--metadata-check',action='store_true');a=parser.parse_args()
 if a.metadata_check:
  if a.pdf or a.write:raise ValueError('METADATA_ONLY_ARGUMENT')
  report=json.loads(DEST.read_text());validate(report,identities());print('Metadata only verified; source-span reproduction NOT_RUN without --pdf.');return
 if not a.pdf:raise ValueError('EXACT_PDF_REQUIRED')
 data=identities();report=build(read_pages(a.pdf),data,precise_refs());validate(report,data);text=serialize(report)
 if a.write:DEST.write_text(text,encoding='utf-8',newline='\n')
 elif DEST.read_text()!=text:raise ValueError('CENSUS_STALE')
 print(json.dumps(report['totals'],ensure_ascii=False))

if __name__=='__main__':main()
