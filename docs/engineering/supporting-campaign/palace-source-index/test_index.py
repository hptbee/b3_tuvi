"""Engineering/mutation controls only. Actual PDF replay is a separate explicit command."""
import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

HERE=Path(__file__).parent
spec=importlib.util.spec_from_file_location('heading_census',HERE/'build.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

class CensusTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.data=m.identities()
  cls.report=json.loads((HERE/'census.generated.json').read_text())

 def test_sparse_census_defines948_queries_without_execution_or_duplicate_matrix(self):
  counts=m.validate(self.report,self.data)
  self.assertEqual(sum(counts),948)
  self.assertNotIn('rows',self.report)
  self.assertEqual(len(self.report['locatedCells']),81)
  self.assertEqual(counts,[867,27,54])
  self.assertEqual(len(self.report['chapterContexts']),12)
  for star,_ in self.report['catalogIdentities']:
   for palace in self.report['palaceOrder']:self.assertIn(m.lookup(self.report,star,palace)['status'],m.STATUS)
  with self.assertRaisesRegex(ValueError,'LOOKUP_IDENTITY'):m.lookup(self.report,'tu_vi','menh')

 def test_exact_names_spelling_only_and_no_palace_or_abbreviation_guess(self):
  names=m.name_index(self.data);ids={x[0]for x in self.report['catalogIdentities']}
  self.assertEqual(m.classify('Thiên Khốc',names,ids),('INDIVIDUAL',['thien_khoc']))
  self.assertEqual(m.classify('Thiên Khốc, Thiên Hư',names,ids),('GROUP',['thien_hu','thien_khoc']))
  self.assertEqual(m.classify('Khốc, Hư',names,ids),('UNMAPPED_OR_NON_SUPPORTING',[]))
  self.assertEqual(m.classify('Tả Phụ, Hữu Bật',names,ids),('GROUP',['huu_bat','ta_phu']))
  self.assertEqual(m.classify('Nhận định ảnh hưởng các sao tọa thủ tại cung Phúc Đức để luận',names,ids),('CONTEXT',[]))
  self.assertEqual(m.classify('Thiên Riêu',names,ids),('UNMAPPED_OR_NON_SUPPORTING',[]))
  ambiguous=copy.deepcopy(self.data);ambiguous['aliases'].append({'name':'Tả Phụ','starId':'huu_bat','evidence':['SYNTHETIC']})
  with self.assertRaisesRegex(ValueError,'AMBIGUOUS_IDENTITY_ALIAS'):m.name_index(ambiguous)

 def test_group_scope_joint_chapter_and_prior_precise_clause_evidence_remain_separate(self):
  self.assertEqual(m.lookup(self.report,'giai_than','tat_ach')['status'],'GROUP_ONLY')
  self.assertEqual(m.lookup(self.report,'giai_than','dien_trach')['status'],m.STATUS[0])
  self.assertTrue(any(r['starId']=='giai_than'and r['palaceId']=='dien_trach'for r in self.report['higherPrecisionEvidence']))
  self.assertEqual(self.report['totals']['higherPrecisionCellsRetained'],11)
  self.assertEqual(self.report['chapterContexts'][0]['scope'],'JOINT_MENH_THAN_CHAPTER_NOT_EXCLUSIVE_MENH')
  self.assertTrue(all(h['chapterScope']=='JOINT_MENH_THAN_CHAPTER_NOT_EXCLUSIVE_MENH'for h in self.report['headings']if h['palaceId']=='menh'))

 def test_changed_identity_source_scope_total_or_publication_claim_is_rejected(self):
  mutants=[
   (lambda r:r.update(authority='APPROVED'),'FALSE_AUTHORITY_PROMOTION'),
   (lambda r:r['totals'].update(newReleased=1),'FALSE_AUTHORITY_PROMOTION'),
   (lambda r:r['source'].update(pdfSha256='0'*64),'SOURCE_IDENTITY'),
   (lambda r:r['scope'].update(sourceConditionsExecutable=True),'FALSE_SOURCE_SCOPE'),
   (lambda r:r['source'].update(sourceAuthentication='AUTHENTICATED'),'FALSE_SOURCE_AUTHORITY'),
   (lambda r:r['source'].update(rights='CLEARED'),'FALSE_SOURCE_AUTHORITY'),
   (lambda r:r['source'].update(imageVerification='VERIFIED'),'FALSE_SOURCE_AUTHORITY'),
   (lambda r:r['scope'].update(bodyMentionsSearched=True),'FALSE_SOURCE_SCOPE'),
   (lambda r:r['headings'][0]['sectionSpans'][0].update(endLine=999999),'SOURCE_SPAN'),
   (lambda r:r['chapterContexts'][0]['spans'][0].update(pdfPage1Based=225),'SOURCE_SPAN'),
   (lambda r:r['headings'][0].update(line=999999),'HEADING_ID'),
   (lambda r:r['pagePins'].pop(),'CHAPTER_PAGE_COVERAGE'),
   (lambda r:r['catalogIdentities'][0].__setitem__(0,'tu_vi'),'CENSUS_IDENTITIES'),
   (lambda r:r['locatedCells'].append(copy.deepcopy(r['locatedCells'][0])),'DUPLICATE_SOURCE_CELL'),
   (lambda r:r['totals'].update(INDIVIDUAL_HEADING_LOCATED=55),'CENSUS_TOTAL'),
   (lambda r:r['headings'][0].update(lfHeadingSha256='0'*64),'SOURCE_HASH'),
   (lambda r:r['chapterContexts'][0].update(scope='EXCLUSIVE_MENH'),'CHAPTER_CONTEXT'),
   (lambda r:r['higherPrecisionEvidence'][0].update(starId='tu_vi'),'HIGHER_PRECISION_IDENTITY'),
  ]
  for mutate,reason in mutants:
   with self.subTest(reason=reason):
    report=copy.deepcopy(self.report);mutate(report)
    with self.assertRaisesRegex(ValueError,reason):m.validate(report,self.data)

 def test_consistently_renamed_heading_cannot_forge_its_coordinates(self):
  report=copy.deepcopy(self.report);old=report['headings'][0]['id'];new='T1:999:999:bogus'
  def rename(value):
   if isinstance(value,str):return new if value==old else value
   if isinstance(value,list):return [rename(item)for item in value]
   if isinstance(value,dict):return {key:rename(item)for key,item in value.items()}
   return value
  with self.assertRaisesRegex(ValueError,'HEADING_ID'):m.validate(rename(report),self.data)

 def test_group_heading_cannot_be_promoted_to_individual(self):
  report=copy.deepcopy(self.report);heading=next(h for h in report['headings']if h['kind']=='GROUP')
  heading['kind']='INDIVIDUAL'
  with self.assertRaisesRegex(ValueError,'CROSS_IDENTITY_SOURCE_SUBSTITUTION|HEADING_SCOPE_PROMOTION'):m.validate(report,self.data)
  report=copy.deepcopy(self.report);heading=report['headings'][0];heading['title']='Fabricated title'
  with self.assertRaisesRegex(ValueError,'HEADING_SCOPE_PROMOTION'):m.validate(report,self.data)

 def test_physical_span_hashing_preserves_original_spaces_and_wrong_pdf_fails_before_parse(self):
  pages={1:'Header\nOriginal clause \nTail',2:'Continued\nNext heading'}
  spans=m.spans(pages,(1,2),(2,1))
  self.assertEqual(spans[0]['lfSpanSha256'],m.sha('Original clause \nTail'))
  self.assertNotEqual(spans[0]['lfSpanSha256'],m.sha('Original clause\nTail'))
  self.assertEqual(pages[1],'Header\nOriginal clause \nTail')
  with tempfile.TemporaryDirectory()as directory:
   wrong=Path(directory)/'not-the-source.pdf';wrong.write_bytes(b'SYNTHETIC wrong PDF control')
   with self.assertRaisesRegex(ValueError,'PDF_HASH_MISMATCH'):m.read_pages(wrong)

if __name__=='__main__':unittest.main()
