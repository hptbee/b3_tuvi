"""Bounded projection of existing evidence; never a release or applicability evaluator."""
import hashlib,json,pathlib,sys
ROOT=pathlib.Path(__file__).resolve().parents[4]
HERE=pathlib.Path(__file__).resolve().parent
IDS=['dao_hoa','thien_khong','phuong_cac','long_tri','thien_quan','thien_phuc','thien_tai','giai_than','luu_ha','thai_tue']
INV='docs/engineering/supporting-campaign/inventory.generated.json'
INDEX='docs/engineering/supporting-campaign/palace-source-index/census.generated.json'
def project(inv,index):
    cells=[c for star in IDS for c in inv['cells'] if c['starId']==star]
    keys=[(c['starId'],c['palaceId']) for c in cells]
    if len(keys)!=120 or len(set(keys))!=120: raise ValueError('Expected exactly 120 distinct selected cells')
    expected={(s,p) for s in IDS for p in index['palaceOrder']}
    if set(keys)!=expected: raise ValueError('Selected star/palace identity mismatch')
    headings={h['id']:h for h in index['headings']}
    refs=sorted({h for c in cells for key in ['individualHeadingIds','groupHeadingIds'] for h in c['headingDiscovery'][key]})
    claims={c['id']:c for c in inv['contextualClaims']}
    claimrefs=sorted({r for c in cells for r in c['sourceClaimIds']})
    return {'authority':'DISCOVERY_AND_EXISTING_REGISTRATION_ONLY_NOT_APPLICABILITY_OR_RELEASE','selectedStarIds':IDS,'cellStatusDefinitions':inv['cellStatusDefinitions'],'cells':cells,'referencedSourceClaims':[claims[r] for r in claimrefs],'referencedHeadings':[headings[r] for r in refs]}
def main():
    out=project(json.loads((ROOT/INV).read_text()),json.loads((ROOT/INDEX).read_text()))
    out['inputPins']={p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in [INV,INDEX]}
    text=json.dumps(out,ensure_ascii=False,indent=2)+'\n'
    target=HERE/'matrix.generated.json'
    if '--check' in sys.argv:
        if not target.exists() or target.read_text()!=text: raise ValueError('Selected context matrix stale')
    else: target.write_text(text)
    print('120 selected cells verified; no applicability, review or release granted')
if __name__=='__main__': main()
