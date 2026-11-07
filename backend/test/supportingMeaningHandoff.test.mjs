// Actual canonical supporting records and read-only review preparation; no synthetic approval or placement grant.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {supportingPublicContentProblems,contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {createSupportingStarReleaseRuntime} from '../src/knowledge/stars/supportingStarRelease.js';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const handoff=read('docs/engineering/release-preparation/supporting-xuong-khuc-b1/handoff.json');
const packet=read('docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json');
const runtime=createSupportingStarReleaseRuntime(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
// The handoff is a registration-time snapshot of the CANONICAL records (frozen packet + registrations, before revisions).
const inputs=readSupportingInputs(root),canonical=JSON.parse(inputs.canonicalPacket),effective=JSON.parse(inputs.packet);
const revisedIds=new Set(Object.values(inputs.revisions).flatMap(text=>JSON.parse(text).revisions.map(r=>r.starId)));
const decisionsOf=starId=>JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===starId).aiVerification;
const artifact=deriveSupportingStarRelease(inputs).artifact;
const RELEASED_KEYS=['content','contentVersion','displayName','provenance','publication','schema','scope','starId'];
const WITHHELD_KEYS=['displayName','publication','schema','scope','starId'];

test('the safe handoff binds exact existing meaning/editorial/source versions, not a new interpretation',()=>{
    const {handoffDigest,...data}=handoff;assert.equal(sha256Hex(canonicalJson(data)),handoffDigest);
    assert.deepEqual(handoff.records.map(r=>r.starId),['van_xuong','van_khuc']);
    for(const summary of handoff.records){
        const r=packet.records.find(r=>r.starId===summary.starId),b=buildBundle('supporting',summary.starId,{root});
        const c=canonical.records.find(x=>x.starId===summary.starId);
        assert.deepEqual(c,r,'the canonical record is the frozen record');
        assert.equal(summary.recordId,r.recordId);assert.equal(summary.scope,'general');
        assert.equal(summary.contentDigest,r.contentDigest);assert.equal(summary.sourceRevision,r.sourceRevision);
        assert.equal(summary.editorialVersion,r.editorialVersion);
        // The bundle digest bound the pre-review bundle, whose currentEvaluation necessarily changes once a decision is
        // recorded (and whose content changes when a revision applies), so only its form is checkable now.
        assert.match(summary.bundleDigest,/^[a-f0-9]{64}$/);
        // The first recorded review reviewed exactly the handed-off digest.
        assert.equal(decisionsOf(summary.starId)[0].reviewedDigest,summary.contentDigest);
        assert.equal(contentDigestOf(c.publicContent),summary.contentDigest);
        assert.deepEqual(supportingPublicContentProblems(c.publicContent),[]);
        // The bundle carries the current effective record: canonical unless a revision names it.
        assert.equal(contentDigestOf(b.publicContent),b.contentDigest);
        assert.deepEqual(supportingPublicContentProblems(b.publicContent),[]);
        if(!revisedIds.has(summary.starId))assert.equal(b.contentDigest,summary.contentDigest);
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
        assert.equal(b.currentEvaluation.checks.integrity,true);
        // Evaluation follows the recorded state: released exactly when the AI check passes with no reason left.
        const released=artifact.stars.find(s=>s.starId===summary.starId).publication==='released';
        assert.equal(b.currentEvaluation.checks.aiVerification,released);
        if(released)assert.deepEqual(b.currentEvaluation.reasons,[]);else assert.ok(b.currentEvaluation.reasons.length>0);
    }
});
test('producing an intact source bundle or a placement match never exposes draft meanings',()=>{
    for(const summary of handoff.records){
        const entry=runtime.entry(summary.starId),committed=artifact.stars.find(s=>s.starId===summary.starId);
        // Publication follows the committed artifact, never the bundle or the handoff.
        assert.equal(entry.publication.state,committed.publication);assert.equal(summary.publication,'WITHHELD');
        if(committed.publication==='released'){
            assert.deepEqual(Object.keys(entry).sort(),RELEASED_KEYS);
            assert.equal(committed.contentDigest,effective.records.find(r=>r.starId===summary.starId).contentDigest);
        }else{
            assert.equal(Object.hasOwn(entry,'content'),false);assert.equal(Object.hasOwn(entry,'provenance'),false);
            assert.deepEqual(Object.keys(entry).sort(),WITHHELD_KEYS);
        }
        assert.doesNotMatch(JSON.stringify(entry),/reviewer|reviewedDigest|sourceRevision|sourceDefinition|reportTemplate|[㐀-鿿]{5,}/u);
    }
    const text=JSON.stringify(handoff);
    assert.doesNotMatch(text,/"publicContent"|"reportTemplate"|"lines"|"paragraphs"/,'tracked handoff contains summaries, not private review/source payloads');
});
