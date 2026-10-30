// Private Wave2 source registration. Applicability, editorial verification and publication remain separate.
// Reuses the existing /3 compiler, preparation boundary, evaluator and integration registry; no second evaluator.
import {createHash} from 'node:crypto';
import {loadWave2Sources,wave2Pins} from './wave2Sources.js';
import {wave1Blocked,compileP2Placement} from './p2Encoding.js';
import {prepareV3P2Unit,prepareP2Archive} from './p2Preparation.js';
import {createP2IntegrationWithArchives} from './p2Integration.js';
import {loadP2Wave1} from './p2Wave1.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const fail=code=>{throw Error(code);};
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
export const WAVE2_DISPOSITIONS=freeze(['READY','READY_PENDING_DECISION','ENCODABLE_PENDING_RESEARCH','NEEDS_PREDICATE','MIGRATION_PENDING','BLOCKED_RESEARCH']);
// One-line reasons; the unit's own blockers/predicate needs are kept verbatim beside them.
const AUTHORITY={READY:'READY_PRIVATE_ONLY',READY_PENDING_DECISION:'POSITIVE_WITHHELD_PENDING_OWNER_DECISION',
    ENCODABLE_PENDING_RESEARCH:'POSITIVE_WITHHELD_PENDING_RESEARCH_DEFINITION',NEEDS_PREDICATE:'POSITIVE_WITHHELD_PREDICATE_UNSUPPORTED',
    MIGRATION_PENDING:'ARCHIVE_ONLY_HISTORICAL_IDENTITY_RETAINED',BLOCKED_RESEARCH:'ARCHIVE_ONLY_RESEARCH_BLOCKED'};

/** Identity guards across the legacy corpus, Wave1 and Wave2. Fail closed on any duplicate. */
function identityGuards(sources,wave1){
    const legacy=new Set(wave1.corpus.entries.map(e=>e.id)),wave1Ids=new Set(wave1.inventory.map(r=>r.unitId));
    const units=sources.contexts.flatMap(c=>c.packet.units),ids=new Set();
    for(const u of units){
        if(ids.has(u.unitId)||legacy.has(u.unitId)||wave1Ids.has(u.unitId))fail(`WAVE2_DUPLICATE_CANONICAL_ID:${u.unitId}`);
        ids.add(u.unitId);
        if(!WAVE2_DISPOSITIONS.includes(u.encodeStatus))fail(`WAVE2_UNKNOWN_DISPOSITION:${u.unitId}`);
        if(u.publication!=='WITHHELD')fail(`WAVE2_PUBLICATION_STATE:${u.unitId}`);
    }
    // Source identity: one active unit per (J2 line, literal clause) across both waves.
    const clauses=new Map();
    for(const u of [...sources.wave1Packets.flatMap(p=>p.units),...units]){
        const key=`${u.locator.path}:${u.locator.line}:${sha(u.clause)}`;
        if(clauses.has(key))fail(`WAVE2_DUPLICATE_SOURCE_IDENTITY:${clauses.get(key)}:${u.unitId}`);
        clauses.set(key,u.unitId);
    }
    // Migration identities must name an existing historical candidate and never compile.
    const reserved=sources.inventory.crossCellAnchors.filter(a=>a.state==='RESERVE_FOR_WAVE2');
    for(const u of units.filter(u=>u.encodeStatus==='MIGRATION_PENDING')){
        if(!legacy.has(u.existingEncoding?.candidateId))fail(`WAVE2_MIGRATION_TARGET_MISSING:${u.unitId}`);
    }
    for(const a of reserved){
        const line=Number(String(a.line).replace(/^J2:/,'')),[,star]=a.otherCell.split(':');
        const hits=units.filter(u=>u.starId===star&&u.locator.line===line&&u.existingEncoding?.candidateId===a.candidateId);
        if(hits.length!==1||hits[0].encodeStatus!=='MIGRATION_PENDING')fail(`WAVE2_RESERVED_ROW_VIOLATION:${a.candidateId}`);
    }
    return {reserved:reserved.map(a=>({candidateId:a.candidateId,cell:a.otherCell,line:a.line,
        unitId:units.find(u=>u.existingEncoding?.candidateId===a.candidateId).unitId}))};
}

export function loadP2Wave2(root,wave1=loadP2Wave1(root)){
    const sources=loadWave2Sources(root),guards=identityGuards(sources,wave1);
    const handles=[],archives=[],inventory=[];
    for(const {family,packet,context} of sources.contexts)for(const raw of packet.units){
        const input={...context,raw};let unit=null,dependencies=[],allowed=false;
        if(wave1Blocked(raw))archives.push(prepareP2Archive(input));
        else{
            const compiled=compileP2Placement(input);
            if(!compiled.valid||compiled.wave!==2)throw Error(`WAVE2_ENCODING_FAILED:${raw.unitId}:${compiled.errors.map(e=>e.code).join(',')}`);
            const prepared=prepareV3P2Unit(compiled.unit,input,sources.relations);
            if(!prepared.valid)throw Error(`WAVE2_PREPARATION_FAILED:${raw.unitId}:${prepared.errors.map(e=>e.code).join(',')}`);
            handles.push(prepared.handle);unit=compiled.unit;dependencies=compiled.dependencies;allowed=compiled.interpretationAllowed===true;
            // Positive authority only for READY units on the reviewed allowlist (a strict subset is allowed).
            if(compiled.interpretationAllowed&&raw.encodeStatus!=='READY')fail(`WAVE2_AUTHORITY_MISMATCH:${raw.unitId}`);
        }
        const withheld=wave2Pins().families.find(f=>f.id===family).withheldReady[raw.unitId]??null;
        if(raw.encodeStatus==='READY'&&!!unit&&!withheld!==allowed)fail(`WAVE2_AUTHORITY_MISMATCH:${raw.unitId}`);
        inventory.push({unitId:raw.unitId,family,starId:raw.starId,palaceId:raw.palace,encodeStatus:raw.encodeStatus,
            authority:withheld?'READY_POSITIVE_WITHHELD_BY_INTEGRATION_REVIEW':AUTHORITY[raw.encodeStatus],withheldReason:withheld,source:raw.locator,clauseSha256:sha(raw.clause),compiled:!!unit,
            interpretationAllowed:allowed,migration:raw.existingEncoding??null,blockers:raw.blockers,
            predicateNeeds:[...new Set(raw.nodes.filter(n=>n.predicateNeed).map(n=>n.predicateNeed))],
            guardedHoaDependencies:dependencies.length,witnessCount:raw.witnesses.length,publication:'WITHHELD'});
    }
    // Separate private registry: the shared 512-handle batch bound is preserved (Wave1 already uses 406).
    const registry=createP2IntegrationWithArchives(handles,archives);
    return freeze({sources,handles,archives,inventory,guards,registry});
}
