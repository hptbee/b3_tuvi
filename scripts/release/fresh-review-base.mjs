/** Read-only native Git checks for the inactive review preflight. This does not
 * select a trusted main, interpret a policy, authenticate a provider, or activate
 * a reviewer. The caller independently chooses the accepted base and exact
 * policy/registry pins and checks role-specific contents.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { bytesSha256 } from './fresh-review-intake.mjs';

const need=(ok,code)=>{if(!ok)throw new Error(code);};
const commit=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const relPath=s=>typeof s==='string'&&/^[A-Za-z0-9._/-]+$/.test(s)
    &&s.split('/').every(p=>p&&p!=='.'&&p!=='..'&&p!=='.git');
function git(root,args){
    // Ignore ambient Git directory/config overrides and replacement refs.
    const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^GIT_/i.test(k)));
    env.GIT_NO_REPLACE_OBJECTS='1';
    try{return execFileSync('git',['-C',root,...args],{env,maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']});}
    catch{throw new Error('REVIEW_BASE_GIT_FAILED');}
}
function recordBlob(root,at,file){
    const row=git(root,['ls-tree','-z',at,'--',file]).toString('utf8');
    const m=/^100(?:644|755) blob ([a-f0-9]{40})\t([^\u0000]+)\u0000$/.exec(row);
    need(m&&m[2]===file,'REVIEW_BASE_REGULAR_BLOB_REQUIRED');
    return git(root,['cat-file','blob',m[1]]);
}
function rejectGrafts(root){
    // Git may apply info/grafts even with replacement-object handling disabled.
    // Check both metadata locations: linked worktrees share the common gitdir.
    const dirs=['--git-dir','--git-common-dir'].map(flag=>
        git(root,['rev-parse','--path-format=absolute',flag]).toString('utf8').trim());
    for(const dir of new Set(dirs)){
        need(path.isAbsolute(dir),'REVIEW_BASE_GIT_DIR_REQUIRED');
        try{
            fs.lstatSync(path.join(dir,'info','grafts'));
        }catch(error){
            if(error.code==='ENOENT')continue;
            throw new Error('REVIEW_BASE_GRAFTS_INSPECTION_FAILED');
        }
        throw new Error('REVIEW_BASE_GRAFTS_FORBIDDEN');
    }
}
function rawParents(root,sha,cache){
    if(cache.has(sha))return cache.get(sha);
    need(commit(sha),'REVIEW_BASE_COMMIT_REQUIRED');
    // Read the object itself, not rev-list/merge-base: those graph commands may
    // rewrite parent edges using grafts or shallow metadata. Re-hash the exact
    // commit object, including its Git type/size header, before using parents.
    const bytes=git(root,['cat-file','commit',sha]);
    const checkedSha=createHash('sha1').update('commit '+bytes.length+'\0').update(bytes).digest('hex');
    need(checkedSha===sha,'REVIEW_BASE_RAW_COMMIT_HASH_MISMATCH');
    const cut=bytes.indexOf(Buffer.from('\n\n'));
    need(cut>0,'REVIEW_BASE_RAW_COMMIT_HEADER_INVALID');
    const headers=bytes.subarray(0,cut).toString('utf8').split('\n');
    need(/^tree [a-f0-9]{40}$/.test(headers[0]),'REVIEW_BASE_RAW_COMMIT_HEADER_INVALID');
    const parents=[];
    let i=1;
    while(i<headers.length&&headers[i].startsWith('parent ')){
        const parent=headers[i].slice(7);
        need(commit(parent)&&!parents.includes(parent),'REVIEW_BASE_RAW_PARENT_INVALID');
        parents.push(parent);i++;
    }
    need(!headers.slice(i).some(h=>h.startsWith('parent ')),'REVIEW_BASE_RAW_PARENT_INVALID');
    cache.set(sha,parents);
    return parents;
}
function rawAncestor(root,older,newer,cache){
    const seen=new Set(),todo=[newer];
    while(todo.length){
        const sha=todo.pop();
        if(sha===older)return true;
        if(seen.has(sha))continue;
        seen.add(sha);
        need(seen.size<=100000,'REVIEW_BASE_GRAPH_LIMIT');
        todo.push(...rawParents(root,sha,cache));
    }
    return false;
}
function firstParentAcceptance(root,accepted,registry,policy,cache){
    const seen=new Set();
    let sha=accepted,foundRegistry=false;
    while(sha){
        need(!seen.has(sha)&&seen.size<100000,'REVIEW_BASE_GRAPH_LIMIT');
        seen.add(sha);
        if(sha===registry)foundRegistry=true;
        if(sha===policy&&foundRegistry)return true;
        sha=rawParents(root,sha,cache)[0];
    }
    return false;
}
/**
 * Verify that separately accepted policy then registration commits both precede
 * the selected base. Both exact record pins must still exist unchanged at that
 * base, and the policy must already be present at registration. Restrictive
 * by design: a later different registry requires a newly reconciled pin.
 * Policy and register code/content authorization checks remain the caller's duty.
 */
export function checkReviewBasePins(root,{acceptedBase,policyCommit,registryCommit,policyPath,registryPath,
    policySha256,registrySha256}={}){
    need([acceptedBase,policyCommit,registryCommit].every(commit)&&policyCommit!==registryCommit,
        'REVIEW_BASE_DISTINCT_COMMITS_REQUIRED');
    need([policyPath,registryPath].every(relPath)&&policyPath!==registryPath
        &&[policySha256,registrySha256].every(digest),'REVIEW_BASE_PIN_SHAPE');
    rejectGrafts(root);
    const cache=new Map();
    for(const sha of [acceptedBase,policyCommit,registryCommit])rawParents(root,sha,cache);
    if(!firstParentAcceptance(root,acceptedBase,registryCommit,policyCommit,cache)){
        // Diagnose real divergent ancestry separately from a topic-branch
        // acceptance; neither is allowed. Uses only authenticated raw parents.
        need(rawAncestor(root,policyCommit,registryCommit,cache)&&rawAncestor(root,registryCommit,acceptedBase,cache),
            'REVIEW_BASE_SEQUENCE_NOT_ANCESTRAL');
        throw new Error('REVIEW_BASE_NOT_FIRST_PARENT_ACCEPTANCE');
    }
    for(const at of [policyCommit,registryCommit,acceptedBase]){
        need(bytesSha256(recordBlob(root,at,policyPath))===policySha256,'REVIEW_BASE_POLICY_PIN_MISMATCH');
    }
    for(const at of [registryCommit,acceptedBase]){
        need(bytesSha256(recordBlob(root,at,registryPath))===registrySha256,'REVIEW_BASE_REGISTRY_PIN_MISMATCH');
    }
    // Merely naming two descendant commits with identical pre-existing files
    // is not evidence of a policy/registration change. Check first-parent blobs.
    // For a history with unusual/root topology, fail closed rather than guessing.
    for(const [at,file,pin] of [[policyCommit,policyPath,policySha256],[registryCommit,registryPath,registrySha256]]){
        const parents=rawParents(root,at,cache);
        need(parents.length>0&&parents.every(commit),'REVIEW_BASE_PARENT_REQUIRED');
        if(at===registryCommit){
            need(rawAncestor(root,policyCommit,parents[0],cache),'REVIEW_BASE_SEQUENCE_NOT_ANCESTRAL');
            need(bytesSha256(recordBlob(root,parents[0],policyPath))===policySha256,'REVIEW_BASE_POLICY_NOT_ACCEPTED_BEFORE_REGISTRATION');
        }
        const rows=git(root,['ls-tree','-z',parents[0],'--',file]);
        if(rows.length)need(bytesSha256(recordBlob(root,parents[0],file))!==pin,'REVIEW_BASE_UNCHANGED_RECORD_COMMIT');
    }
    return {status:'GIT_BASE_PINS_CHECKED_ONLY',acceptedBase,policyCommit,registryCommit,
        policySha256,registrySha256,authority:false,registration:false,publication:false};
}
