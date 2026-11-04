// Actual canonical supporting records and read-only review preparation; no synthetic approval or placement grant.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {supportingPublicContentProblems,contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {createSupportingStarReleaseRuntime} from '../src/knowledge/stars/supportingStarRelease.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const handoff=read('docs/engineering/release-preparation/supporting-xuong-khuc-b1/handoff.json');
const packet=read('docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json');
const runtime=createSupportingStarReleaseRuntime(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));

test('the safe handoff binds exact existing meaning/editorial/source versions, not a new interpretation',()=>{
    const {handoffDigest,...data}=handoff;assert.equal(sha256Hex(canonicalJson(data)),handoffDigest);
    assert.deepEqual(handoff.records.map(r=>r.starId),['van_xuong','van_khuc']);
    for(const summary of handoff.records){
        const r=packet.records.find(r=>r.starId===summary.starId),b=buildBundle('supporting',summary.starId,{root});
        assert.equal(summary.recordId,r.recordId);assert.equal(summary.scope,'general');
        assert.equal(summary.contentDigest,r.contentDigest);assert.equal(summary.sourceRevision,r.sourceRevision);
        assert.equal(summary.editorialVersion,r.editorialVersion);assert.equal(summary.bundleDigest,sha256Hex(canonicalJson(b)));
        assert.equal(contentDigestOf(b.publicContent),summary.contentDigest);
        assert.deepEqual(supportingPublicContentProblems(b.publicContent),[]);
        assert.equal(summary.conditions,r.conditions.length);assert.equal(summary.disputes,r.disputedReadings.length);
        assert.equal(summary.excludedScopes,r.excludedScopes.length);assert.equal(summary.gaps,r.gaps.length);
    }
});
test('review input preserves every cited locator, adverse section and source limitation',()=>{
    for(const summary of handoff.records){
        const b=buildBundle('supporting',summary.starId,{root});
        assert.equal(b.citations.length,summary.citations);assert.equal(summary.locatorHashesMatch,true);
        assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
        assert.ok(b.publicContent.sections.find(s=>s.key==='unfavourable').paragraphs.length>0);
        assert.ok(b.disputes.length>0);assert.equal(summary.sourceAuthentication,'UNRESOLVED');assert.equal(summary.rights,'UNRESOLVED');
        assert.equal(summary.registeredEditorialReview,'NOT_PERFORMED');
        assert.equal(b.currentEvaluation.checks.integrity,true);assert.equal(b.currentEvaluation.checks.aiVerification,false);
        assert.deepEqual(b.currentEvaluation.reasons,['AI_NO_DECISION']);
    }
});
test('producing an intact source bundle or a placement match never exposes draft meanings',()=>{
    for(const summary of handoff.records){
        const entry=runtime.entry(summary.starId);
        assert.equal(entry.publication.state,'withheld');assert.equal(Object.hasOwn(entry,'content'),false);
        assert.equal(Object.hasOwn(entry,'provenance'),false);assert.equal(summary.publication,'WITHHELD');
        assert.deepEqual(Object.keys(entry).sort(),['displayName','publication','schema','scope','starId']);
    }
    const text=JSON.stringify(handoff);
    assert.doesNotMatch(text,/"publicContent"|"reportTemplate"|"lines"|"paragraphs"/,'tracked handoff contains summaries, not private review/source payloads');
});
