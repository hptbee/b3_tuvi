import copy,importlib.util,json,pathlib,unittest
HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('selected_context',HERE/'build.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class ProjectionTests(unittest.TestCase):
 def setUp(self):
  self.inv=json.loads((m.ROOT/m.INV).read_text());self.index=json.loads((m.ROOT/m.INDEX).read_text())
 def test_exact_scope(self):
  x=m.project(self.inv,self.index)
  self.assertEqual(len(x['cells']),120)
  self.assertEqual({c['starId'] for c in x['cells']},set(m.IDS))
  self.assertFalse(any(c['releasedUnitIds'] for c in x['cells']))
 def test_missing_duplicate_and_cross_star_rejected(self):
  for mode in ['missing','duplicate','foreign']:
   inv=copy.deepcopy(self.inv); i=next(i for i,c in enumerate(inv['cells']) if c['starId']==m.IDS[0]);c=inv['cells'][i]
   if mode=='missing': inv['cells'].pop(i)
   elif mode=='duplicate': inv['cells'].append(copy.deepcopy(c))
   else: c['starId']='loc_ton'
   with self.assertRaises(ValueError,msg=mode):m.project(inv,self.index)
 def test_unknown_source_reference_rejected(self):
  inv=copy.deepcopy(self.inv);c=next(c for c in inv['cells'] if c['starId']==m.IDS[0]);c['sourceClaimIds'].append('fabricated')
  with self.assertRaises(KeyError):m.project(inv,self.index)
if __name__=='__main__':unittest.main()
