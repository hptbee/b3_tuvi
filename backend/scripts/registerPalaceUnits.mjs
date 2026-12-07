// Deterministic engineering registration of the P2 palace-family packets (non-Mệnh palaces other than Tài Bạch / Quan Lộc:
// Phúc Đức, Điền Trạch, ...). Never rewrites research, ledgers or release artifacts. Grants no interpretation authority and no
// publication: it only pins the exact packet, source and convention bytes (palace-registry-pins.v1.json, compiler wave 5).
//   node backend/scripts/registerPalaceUnits.mjs --write | --check
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {palacePendingDecisions} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
const R='docs/knowledge/research/';
export const PALACE_REFS={
    p1Ref:`${R}v3-domain-rulings-p1/conventions.json`,p2Ref:`${R}v3-p2-ref001-star-specs/p2-conventions.json`,specsRef:`${R}contextual-stars-v2/SPECS.json`,
    families:[{id:'phucduc1',palace:'phuc_duc',packetRef:`${R}v3-p2-phuc-duc-units/phuc-duc-units.json`},{id:'phuthe1',palace:'phu_the',packetRef:`${R}v3-p2-phu-the-units/phu-the-units.json`},{id:'phucduc2',palace:'phuc_duc',packetRef:`${R}v3-p2-phuc-duc-units-2/phuc-duc-units-2.json`},{id:'dientrach1',palace:'dien_trach',packetRef:`${R}v3-p2-dien-trach-units/dien-trach-units.json`},{id:'tutuc1',palace:'tu_tuc',packetRef:`${R}v3-p2-tu-tuc-units/tu-tuc-units.json`},{id:'phumau1',palace:'phu_mau',packetRef:`${R}v3-p2-phu-mau-units/phu-mau-units.json`},{id:'dientrach3',palace:'dien_trach',packetRef:`${R}v3-p2-dien-trach-units-3/dien-trach-units.json`},{id:'huynhde1',palace:'huynh_de',packetRef:`${R}v3-p2-huynh-de-units/huynh-de-units.json`},{id:'huynhde2',palace:'huynh_de',packetRef:`${R}v3-p2-huynh-de-units-2/huynh-de-units-2.json`},{id:'quanloc3',palace:'quan_loc',packetRef:`${R}v3-p2-quan-loc-units-3/quan-loc-units.json`},{id:'tatach1',palace:'tat_ach',packetRef:`${R}v3-p2-tat-ach-units/tat-ach-units.json`},{id:'phuthe2',palace:'phu_the',packetRef:`${R}v3-p2-phu-the-units-2/phu-the-units-2.json`},{id:'phumau2',palace:'phu_mau',packetRef:`${R}v3-p2-phu-mau-units-2/phu-mau-units-2.json`},{id:'dientrach4',palace:'dien_trach',packetRef:`${R}v3-p2-dien-trach-units-4/dien-trach-units.json`},{id:'dientrachd2',palace:'dien_trach',packetRef:`${R}v3-p2-dien-trach-units-d2/dien-trach-units.json`},{id:'huynhded2',palace:'huynh_de',packetRef:`${R}v3-p2-huynh-de-units-d2/huynh-de-units-d2.json`},{id:'phuthed2',palace:'phu_the',packetRef:`${R}v3-p2-phu-the-units-d2/phu-the-units-d2.json`},{id:'phucducd2',palace:'phuc_duc',packetRef:`${R}v3-p2-phuc-duc-units-d2/phuc-duc-units-d2.json`},{id:'taibachd2',palace:'tai_bach',packetRef:`${R}v3-p2-tai-bach-units-d2/tai-bach-units-d2.json`},{id:'tatachd2',palace:'tat_ach',packetRef:`${R}v3-p2-tat-ach-units-d2/tat-ach-units.json`},{id:'tutucd2',palace:'tu_tuc',packetRef:`${R}v3-p2-tu-tuc-units-d2/tu-tuc-units.json`},
        // Batch E (v3-p2-batch-e-units): one packet per function palace.
        {id:'tutuce',palace:'tu_tuc',packetRef:`${R}v3-p2-batch-e-units/tu-tuc-units-e.json`},{id:'noboce',palace:'no_boc',packetRef:`${R}v3-p2-batch-e-units/no-boc-units-e.json`},{id:'dientrache',palace:'dien_trach',packetRef:`${R}v3-p2-batch-e-units/dien-trach-units-e.json`},{id:'huynhdee',palace:'huynh_de',packetRef:`${R}v3-p2-batch-e-units/huynh-de-units-e.json`},
        // Batch F (v3-p2-batch-f-units): one packet per function palace.
        {id:'phumauf',palace:'phu_mau',packetRef:`${R}v3-p2-batch-f-units/phu-mau-units-f.json`},{id:'phucducf',palace:'phuc_duc',packetRef:`${R}v3-p2-batch-f-units/phuc-duc-units-f.json`},{id:'taibachf',palace:'tai_bach',packetRef:`${R}v3-p2-batch-f-units/tai-bach-units-f.json`},{id:'phuthef',palace:'phu_the',packetRef:`${R}v3-p2-batch-f-units/phu-the-units-f.json`},{id:'tutucf',palace:'tu_tuc',packetRef:`${R}v3-p2-batch-f-units/tu-tuc-units-f.json`},
        // Batch G (v3-p2-batch-g-units): one packet per function palace.
        {id:'quanlocg',palace:'quan_loc',packetRef:`${R}v3-p2-batch-g-units/quan-loc-units-g.json`},{id:'tutucg',palace:'tu_tuc',packetRef:`${R}v3-p2-batch-g-units/tu-tuc-units-g.json`},
        // Batch H (v3-p2-batch-h-units): one packet per function palace.
        {id:'phumauh',palace:'phu_mau',packetRef:`${R}v3-p2-batch-h-units/phu-mau-units-h.json`},{id:'tutuch',palace:'tu_tuc',packetRef:`${R}v3-p2-batch-h-units/tu-tuc-units-h.json`},
        // Tật Ách g1 (v3-p2-tat-ach-units-g1): the Thiên Đồng / Cự Môn pair clause, READY_PENDING_DECISION on MDC-D3/1#L-10.
        {id:'tatachg1',palace:'tat_ach',packetRef:`${R}v3-p2-tat-ach-units-g1/tat-ach-units-g1.json`},
        // Wave-G2 successor (v3-p2-wave-g2-br-successor, PR #633): clean MDC-P2BR/1-gated solo packets.
        {id:'huynhdeg2s',palace:'huynh_de',packetRef:`${R}v3-p2-wave-g2-br-successor/huynh-de-units-g2s.json`},{id:'taibachg2s',palace:'tai_bach',packetRef:`${R}v3-p2-wave-g2-br-successor/tai-bach-units-g2s.json`},{id:'tatachg2s',palace:'tat_ach',packetRef:`${R}v3-p2-wave-g2-br-successor/tat-ach-units-g2s.json`},{id:'tutucg2s',palace:'tu_tuc',packetRef:`${R}v3-p2-wave-g2-br-successor/tu-tuc-units-g2s.json`},{id:'dientrachg2s',palace:'dien_trach',packetRef:`${R}v3-p2-wave-g2-br-successor/dien-trach-units-g2s.json`},
        // P2-BR G3 r2 (v3-p2-batch-g3-br-units-r2, PR #629): the clean packets only; the *-disputed.json packets are never registered.
        {id:'nobocg3r2',palace:'no_boc',packetRef:`${R}v3-p2-batch-g3-br-units-r2/no-boc-units-g3r2.json`},{id:'thiendig3r2',palace:'thien_di',packetRef:`${R}v3-p2-batch-g3-br-units-r2/thien-di-units-g3r2.json`},{id:'taibachg3r2',palace:'tai_bach',packetRef:`${R}v3-p2-batch-g3-br-units-r2/tai-bach-units-g3r2.json`},{id:'huynhdeg3r2',palace:'huynh_de',packetRef:`${R}v3-p2-batch-g3-br-units-r2/huynh-de-units-g3r2.json`},{id:'phucducg3r2',palace:'phuc_duc',packetRef:`${R}v3-p2-batch-g3-br-units-r2/phuc-duc-units-g3r2.json`},
        // P2-BR BR1 r2 (v3-p2-batch-br1-units-r2, PR #630): the clean packets only; the *-disputed.json packets are never registered.
        {id:'huynhdebr1r2',palace:'huynh_de',packetRef:`${R}v3-p2-batch-br1-units-r2/huynh-de-units-br1r2.json`},{id:'nobocbr1r2',palace:'no_boc',packetRef:`${R}v3-p2-batch-br1-units-r2/no-boc-units-br1r2.json`},{id:'tatachbr1r2',palace:'tat_ach',packetRef:`${R}v3-p2-batch-br1-units-r2/tat-ach-units-br1r2.json`},
        // Wave H (v3-p2-wave-h-br-units, PR #650): new solo units in the cohort-registrable layout (MDC-P2BR/1; P2-SETS keys as listed per unit).
        {id:'phumauwhb',palace:'phu_mau',packetRef:`${R}v3-p2-wave-h-br-units/phu-mau-units-whb.json`},{id:'tutucwhb',palace:'tu_tuc',packetRef:`${R}v3-p2-wave-h-br-units/tu-tuc-units-whb.json`},{id:'tatachwhb',palace:'tat_ach',packetRef:`${R}v3-p2-wave-h-br-units/tat-ach-units-whb.json`},
        // Pre-authored G2/BR1 disputed packets (CSI-D-035, 043, 045, 047, 052, 061 added to p2Palaces.js publishedDisputeIds).
        {id:'dientrachcmg2s',palace:'dien_trach',packetRef:`${R}v3-p2-wave-g2-br-successor/dien-trach-cu-mon-units-g2s.research.json`},
        {id:'quanlocg2s',palace:'quan_loc',packetRef:`${R}v3-p2-wave-g2-br-successor/quan-loc-units-g2s.research.json`},
        {id:'thiendig2s',palace:'thien_di',packetRef:`${R}v3-p2-wave-g2-br-successor/thien-di-units-g2s.research.json`},
        {id:'quanlocbr1r2d',palace:'quan_loc',packetRef:`${R}v3-p2-batch-br1-units-r2/quan-loc-units-br1r2-disputed.json`},
        {id:'nobocbr1r2d',palace:'no_boc',packetRef:`${R}v3-p2-batch-br1-units-r2/no-boc-units-br1r2-disputed.json`},
        {id:'taibachbr1r2d',palace:'tai_bach',packetRef:`${R}v3-p2-batch-br1-units-r2/tai-bach-units-br1r2-disputed.json`},
        // NOD wave packets (docs/engineering/release-preparation/nod-wave-units, CSI-D-033, 049, 072 in p2Palaces.js closure).
        {id:'phumaunod',palace:'phu_mau',packetRef:'docs/engineering/release-preparation/nod-wave-units/phu-mau-units-nod.json'},
        {id:'quanlocnod',palace:'quan_loc',packetRef:'docs/engineering/release-preparation/nod-wave-units/quan-loc-units-nod.json'},
        {id:'nobocnod',palace:'no_boc',packetRef:'docs/engineering/release-preparation/nod-wave-units/no-boc-units-nod.json'},
        {id:'taibachnod',palace:'tai_bach',packetRef:'docs/engineering/release-preparation/nod-wave-units/tai-bach-units-nod.json'},
        {id:'nobocthaiam',palace:'no_boc',packetRef:'docs/engineering/release-preparation/nod-wave-units/no-boc-thai-am-nod.json'},
        {id:'noboctlcm',palace:'no_boc',packetRef:'docs/engineering/release-preparation/nod-wave-units/no-boc-tl-cm-nod.json'},
        {id:'huynhdew6nod',palace:'huynh_de',packetRef:'docs/engineering/release-preparation/nod-wave-units/huynh-de-w6-nod.json'},
        {id:'quanlocw6nod',palace:'quan_loc',packetRef:'docs/engineering/release-preparation/nod-wave-units/quan-loc-w6-nod.json'},
        {id:'tutucw6nod',palace:'tu_tuc',packetRef:'docs/engineering/release-preparation/nod-wave-units/tu-tuc-w6-nod.json'},
        {id:'dientrachw6nod',palace:'dien_trach',packetRef:'docs/engineering/release-preparation/nod-wave-units/dien-trach-w6-nod.json'},
        // NOD wave 7 packets (docs/engineering/release-preparation/nod-wave-units, 5 actionable Chính Tinh cells under active AUTHORITY_V2).
        {id:'huynhdew7nod',palace:'huynh_de',packetRef:'docs/engineering/release-preparation/nod-wave-units/huynh-de-w7-nod.json'},
        {id:'phuthew7nod',palace:'phu_the',packetRef:'docs/engineering/release-preparation/nod-wave-units/phu-the-w7-nod.json'},
        {id:'phumauw7nod',palace:'phu_mau',packetRef:'docs/engineering/release-preparation/nod-wave-units/phu-mau-w7-nod.json'},
        {id:'tatachw7nod',palace:'tat_ach',packetRef:'docs/engineering/release-preparation/nod-wave-units/tat-ach-w7-nod.json'},
        {id:'thiendiw7nod',palace:'thien_di',packetRef:'docs/engineering/release-preparation/nod-wave-units/thien-di-w7-nod.json'},
        // NOD wave 7.2 packets (docs/engineering/release-preparation/nod-wave-units, 3 actionable co-host Chính Tinh cells under active AUTHORITY_V2).
        {id:'phuthetdw72nod',palace:'phu_the',packetRef:'docs/engineering/release-preparation/nod-wave-units/phu-the-td-w72-nod.json'},
        {id:'phumautdw72nod',palace:'phu_mau',packetRef:'docs/engineering/release-preparation/nod-wave-units/phu-mau-td-w72-nod.json'},
        {id:'dientrachtdw72nod',palace:'dien_trach',packetRef:'docs/engineering/release-preparation/nod-wave-units/dien-trach-td-w72-nod.json'},
        // Tử Tức Cự Môn successor (v3-p2-tu-tuc-cu-mon-successor): new unit P2:cu_mon:tu_tuc:2, READY_PENDING_DECISION on MDC-P2SETS/1.
        {id:'tutuccm2',palace:'tu_tuc',packetRef:`${R}v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json`}],
};
const source=json(PALACE_REFS.specsRef).sources.J2;
const families=PALACE_REFS.families.map(f=>{
    const packet=json(f.packetRef);
    // READY, or READY_PENDING_DECISION with P2-reachable decision keys (palacePendingDecisions throws otherwise; MDC-P2SETS/1).
    if(packet.units.some(u=>u.palace!==f.palace||!['READY','READY_PENDING_DECISION'].includes(u.encodeStatus)))throw Error('PALACE_PACKET_SCOPE');
    for(const u of packet.units)palacePendingDecisions(u);
    return {id:f.id,palace:f.palace,packetRef:f.packetRef,stars:[...new Set(packet.units.map(u=>u.starId))].sort(),
        packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(PALACE_REFS.p1Ref)),p2Conventions:reviewedDigest(json(PALACE_REFS.p2Ref)),
        units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))};
});
const files=[PALACE_REFS.p1Ref,PALACE_REFS.p2Ref,PALACE_REFS.specsRef,source.path,`${R}v3-domain-rulings-p1/relations.json`,...families.map(f=>f.packetRef)];
const pins={schema:'b3.palace-registration/1',p1Ref:PALACE_REFS.p1Ref,p2Ref:PALACE_REFS.p2Ref,specsRef:PALACE_REFS.specsRef,relationsRef:`${R}v3-domain-rulings-p1/relations.json`,
    files:Object.fromEntries(files.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')])),families};
const out=resolve(root,'backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json'),text=JSON.stringify(pins,null,2)+'\n';
if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(out,text);
else if(fs.readFileSync(out,'utf8').replaceAll('\r\n','\n')!==text)throw Error('PALACE_REGISTRATION_DRIFT');
console.log(`P2 palace-family exact source registrations ${process.argv[2]==='--write'?'written':'verified'}: ${families.reduce((n,f)=>n+Object.keys(f.units).length,0)} units; publication WITHHELD.`);
