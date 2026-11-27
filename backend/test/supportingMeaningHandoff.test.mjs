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
import {aiReportPath,reportSha256Of} from '../src/knowledge/stars/aiReleasePolicy.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const handoff=read('docs/engineering/release-preparation/supporting-xuong-khuc-b1/handoff.json');
const packet=read('docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json');
const artifact=read('backend/src/knowledge/stars/supporting-star-release.v1.json');
const runtime=createSupportingStarReleaseRuntime(artifact);
// packet is the committed (pre-revision) packet the handoff was made from; effective has committed revisions applied.
const inputs=readSupportingInputs(root),effective=JSON.parse(inputs.packet),derived=deriveSupportingStarRelease(inputs);
const NO_DECISION={reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}};
const CLAIM_KEYS=['nameVi','nameHan','aliases','classification','attributes','themes','conditions','limitationsVi','excludedScopes','gaps','sourceCorrections'];
const revisionChain=id=>Object.values(inputs.revisions).flatMap(t=>JSON.parse(t).revisions).filter(r=>r.starId===id);
// The review bundle as it was built for the handoff record before any decision, revision, or later reviewer-profile template updates.
function historicalBundle(id){
    const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id);
    const historicalProfilePrompt='<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: claude-opus-5-5 or claude-sonnet-5-5)>';
    return {...b,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,currentEvaluation:NO_DECISION,publicContent:r.publicContent,claims:Object.fromEntries(CLAIM_KEYS.filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]])),disputes:r.disputedReadings??[],reportPath:aiReportPath('supporting-stars-v1',id,r.contentDigest),reportTemplate:{...b.reportTemplate,reviewedDigest:r.contentDigest,profileId:historicalProfilePrompt}};
}

test('the safe handoff binds exact existing meaning/editorial/source versions, not a new interpretation',()=>{
    const {handoffDigest,...data}=handoff;assert.equal(sha256Hex(canonicalJson(data)),handoffDigest);
    assert.deepEqual(handoff.records.map(r=>r.starId),['van_xuong','van_khuc']);
    for(const summary of handoff.records){
        const r=packet.records.find(r=>r.starId===summary.starId),e=effective.records.find(r=>r.starId===summary.starId),b=buildBundle('supporting',summary.starId,{root});
        assert.equal(summary.recordId,r.recordId);assert.equal(summary.scope,'general');
        assert.equal(summary.contentDigest,r.contentDigest);assert.equal(summary.sourceRevision,r.sourceRevision);
        assert.equal(summary.editorialVersion,r.editorialVersion);assert.equal(summary.bundleDigest,sha256Hex(canonicalJson(historicalBundle(summary.starId))));
        // The current bundle reviews the effective record; it differs from the handoff only through committed revisions.
        assert.equal(b.contentDigest,e.contentDigest);assert.equal(contentDigestOf(b.publicContent),e.contentDigest);
        const chain=revisionChain(summary.starId);
        if(chain.length){assert.equal(chain[0].base.contentDigest,summary.contentDigest);assert.equal(e.editorialVersion,chain.at(-1).editorialVersion);for(const rev of chain)assert.equal(typeof inputs.reports[rev.motivatedBy.reportPath],'string');}
        else assert.deepEqual(e,r);
        for(const key of ['conditions','disputedReadings','excludedScopes','gaps'])assert.deepEqual(e[key],r[key],summary.starId+':'+key);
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
        // The bundle grants nothing: its evaluation is exactly the release evaluator's, from committed decisions only.
        const result=derived.evaluation.records.find(r=>r.starId===summary.starId);
        assert.equal(b.currentEvaluation.checks.integrity,true);assert.deepEqual(b.currentEvaluation,{reasons:result.reasons,checks:result.checks});
        const entry=JSON.parse(inputs.aiLedger).entries.find(r=>r.starId===summary.starId);
        for(const d of entry.aiVerification){const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string',d.reportPath);assert.equal(reportSha256Of(text),d.reportSha256);const report=JSON.parse(text);assert.equal(report.starId,summary.starId);assert.equal(report.reviewedDigest,d.reviewedDigest);assert.equal(report.decision,d.decision);}
        if(result.checks.aiVerification)assert.ok(entry.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===b.contentDigest));
        assert.deepEqual(entry.rights,{status:'UNRESOLVED'});assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});
    }
});
test('producing an intact source bundle or a placement match never exposes draft meanings',()=>{
    const stars=artifact.stars;
    for(const summary of handoff.records){
        const entry=runtime.entry(summary.starId),star=stars.find(s=>s.starId===summary.starId),result=derived.evaluation.records.find(r=>r.starId===summary.starId);
        assert.equal(summary.publication,'WITHHELD');
        assert.equal(star.publication,result.eligible?'released':'withheld');
        if(star.publication==='released'){
            // Only the reviewed effective content is served, never the handoff's earlier draft digest unless unrevised.
            assert.equal(entry.publication.state,'released');assert.deepEqual(entry.content,star.publicContent);assert.deepEqual(entry.provenance,star.provenance);
            assert.equal(contentDigestOf(entry.content),effective.records.find(r=>r.starId===summary.starId).contentDigest);
            assert.deepEqual(Object.keys(entry).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);
            assert.doesNotMatch(JSON.stringify(entry),/reviewer|reviewedDigest|reportPath|sourceRevision|contentDigest|editorialVersion|lfSha256|sourceFiles|UNRESOLVED|rights/);
        }else{
            assert.equal(entry.publication.state,'withheld');assert.equal(Object.hasOwn(entry,'content'),false);
            assert.equal(Object.hasOwn(entry,'provenance'),false);
            assert.deepEqual(Object.keys(entry).sort(),['displayName','publication','schema','scope','starId']);
        }
    }
    const text=JSON.stringify(handoff);
    assert.doesNotMatch(text,/"publicContent"|"reportTemplate"|"lines"|"paragraphs"/,'tracked handoff contains summaries, not private review/source payloads');
});
