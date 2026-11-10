import shutil,subprocess,sys,tempfile,unittest
from pathlib import Path

class PrivateProposalTest(unittest.TestCase):
 def test_missing_or_changed_source_and_promotion_fail(self):
  src=Path(__file__).resolve().parent
  pdf=Path('/tmp/b3-supporting-tan-bien.pdf')
  if not pdf.exists(): self.skipTest('exact working PDF not supplied')
  with tempfile.TemporaryDirectory() as d:
   dst=Path(d)/'packet';shutil.copytree(src,dst)
   def run(optimized=False):return subprocess.run([sys.executable,*(['-O'] if optimized else []),str(dst/'verify.py'),str(pdf)],capture_output=True).returncode
   self.assertEqual(run(),0);self.assertEqual(run(True),0)
   section=dst/'evidence'/'section.txt';old=section.read_bytes();section.write_bytes(old+b'changed');self.assertNotEqual(run(),0);self.assertNotEqual(run(True),0);section.write_bytes(old)
   proposal=dst/'candidates.authored.json';original=proposal.read_text()
   for before,after in [('WITHHELD_PRIVATE_NOT_CANONICAL','RELEASED'),('thai_tue','thien_khong'),('phu_the','menh'),('xích mích','hòa thuận')]:
    proposal.write_text(original.replace(before,after));self.assertNotEqual(run(),0);self.assertNotEqual(run(True),0)

if __name__=='__main__':unittest.main()
