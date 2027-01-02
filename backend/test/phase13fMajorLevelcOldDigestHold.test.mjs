import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { PRE_FALLBACK_MAJOR_LEVELC_CONTENT_DIGESTS, isMajorLevelCComplementUpgraded } from '../src/knowledge/v3Release/v3Policy.js';

// Pre-fallback identity comes from the accepted base, not current candidate
// release or re-authored cards. This receipt authenticates no new approval.
const accepted='0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc';
const root=fileURLToPath(new URL('../../',import.meta.url));
const get=p=>execFileSync('git',['--no-replace-objects','show',accepted+':'+p],{cwd:root,maxBuffer:32*1024*1024});
const release=JSON.parse(get('backend/src/knowledge/v3Release/v3-release.v1.json'));
const ledger=JSON.parse(get('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
test('all eight frozen pre-fallback digests exactly match accepted release and remain held',()=>{
 assert.equal(Object.keys(PRE_FALLBACK_MAJOR_LEVELC_CONTENT_DIGESTS).length,8);
 for(const [uid,digest] of Object.entries(PRE_FALLBACK_MAJOR_LEVELC_CONTENT_DIGESTS)){
  assert.match(digest,/^[a-f0-9]{64}$/);
  const cid='v3u-'+Buffer.from(uid).toString('base64url');
  const card=release.candidates.find(c=>c.candidateId===cid);
  assert.equal(card.publication,'released');
  assert.equal(card.contentDigest,digest);
  const row=ledger.entries.find(e=>e.starId===cid&&e.contentDigest===digest);
  const approval=row.aiVerification.find(a=>a.decision==='approved'&&a.reviewedDigest===digest);
  assert.equal(createHash('sha256').update(get(approval.reportPath)).digest('hex'),approval.reportSha256);
  // Synthetic concise prose with matching old digest must STILL be held;
  // a fixture cannot turn the old public approval into a complement revision.
  const publicContent=Object.fromEntries(Object.entries(card.publicContent).map(([k,v])=>
   [k,k==='paragraphs'?['Điều kiện được nêu rõ.']:k.endsWith('Vi')?'Điều kiện được nêu rõ.':v]));
  assert.equal(isMajorLevelCComplementUpgraded({eligible:true,contentDigest:digest},{contentDigest:digest,publicContent}),false);
 }
});
