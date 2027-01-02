/**
 * Private-only append journal for structural preflight events.
 * No live release path calls this. The caller must own a private directory and an
 * independently protected expected head; this is not self-authenticating trust.
 * Never commit a real journal, identity aliases, or execution evidence.
 */
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import { EVENT_SCHEMA, bytesSha256, preflightFreshReview } from './fresh-review-intake.mjs';

const schema='b3.fresh-review-private-journal/1';
const namePattern=/^(\d{8})-([a-f0-9]{64})\.json$/;
const requireOk=(ok,code)=>{if(!ok)throw new Error(code);};
const digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);

function checkDirectory(dir){
    requireOk(typeof dir==='string'&&path.isAbsolute(dir)&&dir===path.resolve(dir),'JOURNAL_ABSOLUTE_PRIVATE_DIR_REQUIRED');
    // Refuse symlinks in every component; caller owns the directory and protects
    // ancestor permissions from concurrent replacement (Windows: ACL review).
    const root=path.parse(dir).root;
    let current=root;
    for(const component of dir.slice(root.length).split(path.sep).filter(Boolean)){
        current=path.join(current,component);
        const stat=fs.lstatSync(current);
        requireOk(stat.isDirectory()&&!stat.isSymbolicLink(),'JOURNAL_UNSAFE_DIR');
    }
    const stat=fs.lstatSync(dir);
    if(process.platform!=='win32'){
        requireOk(stat.uid===process.getuid()&&(stat.mode&0o077)===0,'JOURNAL_PRIVATE_PERMISSIONS_REQUIRED');
    }
}
function readUnderLock(dir){
    const names=fs.readdirSync(dir).filter(n=>n!=='.lock').sort();
    let head=null;
    const events=[];
    for(let i=0;i<names.length;i++){
        const n=names[i],m=namePattern.exec(n);
        requireOk(m&&Number(m[1])===i+1,'JOURNAL_UNEXPECTED_ENTRY_OR_GAP');
        const file=path.join(dir,n),stat=fs.lstatSync(file);
        requireOk(stat.isFile()&&!stat.isSymbolicLink()&&stat.nlink===1,'JOURNAL_UNSAFE_ENTRY');
        if(process.platform!=='win32')requireOk(stat.uid===process.getuid()&&(stat.mode&0o077)===0,'JOURNAL_PRIVATE_PERMISSIONS_REQUIRED');
        const bytes=fs.readFileSync(file),sha=bytesSha256(bytes);
        requireOk(sha===m[2],'JOURNAL_HASH_MISMATCH');
        let record;
        try{record=parseStrictJson(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{throw new Error('JOURNAL_MALFORMED');}
        requireOk(record&&Object.keys(record).length===4&&record.schema===schema&&record.sequence===i+1
            &&record.previous===head&&record.event?.schema===EVENT_SCHEMA,'JOURNAL_CHAIN_MISMATCH');
        head=sha;events.push(record.event);
    }
    return {head,events};
}
function syncDirectory(dir){
    // fsync directory metadata where OS exposes it. Windows ACL/durable filesystem
    // semantics must be checked on native Windows before any active adapter uses this.
    if(process.platform==='win32')return;
    const fd=fs.openSync(dir,'r');
    try{fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
}
function underLock(dir, fn){
    checkDirectory(dir);
    const lock=path.join(dir,'.lock');
    try{fs.mkdirSync(lock,{mode:0o700});}catch(e){
        if(e.code==='EEXIST')throw new Error('JOURNAL_LOCKED_NO_AUTOMATIC_RECOVERY');
        throw e;
    }
    try{return fn(lock);}finally{
        // An interrupted writer leaves .lock. No automatic lock deletion/replay.
        fs.rmdirSync(lock);
        syncDirectory(dir);
    }
}
/**
 * Read private chain (non-authorizing). Caller compares head with independently
 * protected checkpoint. expectedHead=null means an intentionally new journal.
 */
export function readPrivateReviewJournal(dir,expectedHead){
    requireOk(expectedHead===null||digest(expectedHead),'JOURNAL_EXPECTED_HEAD_REQUIRED');
    return underLock(dir,()=>{
        const state=readUnderLock(dir);
        requireOk(state.head===expectedHead,'JOURNAL_EXPECTED_HEAD_MISMATCH');
        return state;
    });
}
/**
 * Serialize validation and append across processes. The only stored data is the
 * private proposal event; no raw report or host evidence bytes are copied. The
 * returned head must be separately protected before the next call. This chain
 * is not an immutable trusted store against an attacker with directory access.
 */
export function appendPrivateReviewProposal(dir,expectedHead,proposal,inputs={}){
    requireOk(expectedHead===null||digest(expectedHead),'JOURNAL_EXPECTED_HEAD_REQUIRED');
    requireOk(!Object.hasOwn(inputs,'priorEvents'),'JOURNAL_CALLER_HISTORY_FORBIDDEN');
    return underLock(dir, lock=>{
        const state=readUnderLock(dir);
        requireOk(state.head===expectedHead,'JOURNAL_EXPECTED_HEAD_MISMATCH');
        const result=preflightFreshReview(proposal,{...inputs,priorEvents:state.events});
        const sequence=state.events.length+1;
        requireOk(sequence<=99999999,'JOURNAL_SEQUENCE_LIMIT');
        const bytes=Buffer.from(JSON.stringify({schema,sequence,previous:state.head,event:result.event})+'\n');
        const head=bytesSha256(bytes);
        const file=path.join(dir,String(sequence).padStart(8,'0')+'-'+head+'.json');
        const temp=path.join(lock,'event-'+randomUUID());
        const fd=fs.openSync(temp,'wx',0o600);
        try{fs.writeFileSync(fd,bytes);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
        try{
            // Atomic, no replacement of any previous event. A crash leaves the
            // lock for manual inspection, never a silently truncated ledger.
            fs.linkSync(temp,file);
        }finally{fs.unlinkSync(temp);}
        syncDirectory(dir);
        return {...result,head,sequence};
    });
}
