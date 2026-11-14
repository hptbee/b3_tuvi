// Builds phu-the-units-d2-r2.json: the registered same-ID source successor of P2:thien_dong:phu_the:1 (frozen ../v3-p2-phu-the-units-d2).
// The unit is the verified proposal of docs/engineering/release-preparation/phu-the-d2-source-successor, captured byte-for-byte as an
// object (same reviewedDigest); only packet-level metadata (about, witness-input path) is set here. The frozen predecessor packet and
// its generator are never edited. Registration is backend/scripts/registerPalaceSuccessors.mjs (palace-successor-pins.v1.json).
//   node docs/knowledge/research/v3-p2-phu-the-units-d2-r2/build-units.mjs --check | --write
import {readFileSync,writeFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {reviewedDigest} from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const here=p=>fileURLToPath(new URL(p,import.meta.url));
const ROOT=here('../../../../');
const OUT=here('phu-the-units-d2-r2.json');
export const PACKET_REF='docs/knowledge/research/v3-p2-phu-the-units-d2-r2/phu-the-units-d2-r2.json';
export const PROPOSAL='docs/engineering/release-preparation/phu-the-d2-source-successor/phu-the-d2-successor.proposed.json';
export const PROVENANCE='docs/engineering/release-preparation/phu-the-d2-source-successor/provenance.json';
export const BASE_PACKET='docs/knowledge/research/v3-p2-phu-the-units-d2/phu-the-units-d2.json';
export const BASE_UNIT_DIGEST='a9ffd5914545b194080b3db308318beb94292d7c8733a7accf1adc2c8ce93ad9';
export const SUCCESSOR_UNIT_DIGEST='66eb3b99b1034395748e6d80d5df8765d09238e4063c3780aaa25c1ef23c0867';
const json=p=>JSON.parse(readFileSync(ROOT+p,'utf8'));
export function build(){
    const proposal=json(PROPOSAL),provenance=json(PROVENANCE),base=json(BASE_PACKET);
    if(proposal.units.length!==1||provenance.successorUnitDigest!==SUCCESSOR_UNIT_DIGEST)throw Error('PROPOSAL_SCOPE');
    const unit=proposal.units[0],old=base.units.find(u=>u.unitId===unit.unitId);
    if(!old||reviewedDigest(old)!==BASE_UNIT_DIGEST||!isDeepStrictEqual(unit.supersedes,{unitDigest:BASE_UNIT_DIGEST})||reviewedDigest(unit)!==SUCCESSOR_UNIT_DIGEST)throw Error('SUCCESSOR_IDENTITY');
    if(unit.encodeStatus!=='READY_PENDING_DECISION'||!isDeepStrictEqual(unit.blockers,['MDC-P2SETS/1#P2-SISHA']))throw Error('SUCCESSOR_STATUS');
    return {...proposal,
        about:'Phu Thê (夫妻宮) d2 source successor r2: the same-ID successor of P2:thien_dong:phu_the:1 (frozen ../v3-p2-phu-the-units-d2, unit digest a9ffd591…), adding the J2:592 Văn Xương 加羊陀火鈴空劫深忌 limb as an UNRESOLVED exclusion arm. Captured from the verified proposal in docs/engineering/release-preparation/phu-the-d2-source-successor. READY_PENDING_DECISION on MDC-P2SETS/1#P2-SISHA (recommended, not activated). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a review, approval or release.',
        inputs:{...proposal.inputs,witnessInputs:'../v3-p2-phu-the-units-d2/witness-inputs.json'}};
}
const text=()=>JSON.stringify(build(),null,2)+'\n';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
    const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
    if(mode==='--write')writeFileSync(OUT,text());
    else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('PHU_THE_D2_R2_PACKET_STALE');process.exit(1);}
    console.log(`phu-the-units-d2-r2.json ${mode==='--write'?'written':'verified'} (unit ${SUCCESSOR_UNIT_DIGEST.slice(0,8)} supersedes ${BASE_UNIT_DIGEST.slice(0,8)})`);
}
