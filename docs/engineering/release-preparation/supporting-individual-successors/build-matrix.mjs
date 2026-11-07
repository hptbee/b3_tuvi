// Current overlay of the existing 79-identity inventory; no source authoring or permission.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {listCatalogStars} from '../../../../backend/src/engine/starCatalog.js';
import {readSupportingInputs,deriveSupportingStarRelease} from '../../../../backend/scripts/buildStarRelease.mjs';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const read=p=>JSON.parse(fs.readFileSync(root+p,'utf8'));
const prep='docs/engineering/release-preparation/';
const historical=read(prep+'supporting-backlog/matrix.generated.json');
const inputs=readSupportingInputs(root);if(inputs.revisionProblem)throw Error(inputs.revisionProblem);
const packet=JSON.parse(inputs.packet),ledger=JSON.parse(inputs.aiLedger);
const release=deriveSupportingStarRelease(inputs).artifact;
const groups=[
 [['thien_quan','thien_phuc','tam_thai','bat_toa','an_quang','thien_quy'],'SOURCE_LIMITED','Individual general-meaning attribution remains unresolved in shared T1 sections3.34/3.35/3.46. Placement/header/element evidence alone does not allocate meaning. Thiên Quý also retains its placement ambiguity.',prep+'supporting-ten-star-scope/source-audit.json'],
 [['long_tri','phuong_cac','thai_phu','phong_cao','dia_giai','thien_giai','thien_duc','nguyet_duc'],'SOURCE_LIMITED','Shared pair/group general scope; no individually named general core established. Giải Thần’s individual tail cannot be transferred to Thiên/Địa Giải. Preserve natal/annual Đức distinction.',prep+'supporting-cohort-c-1/blocked.authored.json'],
 [['co_than','qua_tu','thien_khoc','thien_hu','tang_mon','bach_ho'],'SOURCE_LIMITED','Shared general attribution unresolved; retain complete pair passages and favourable exceptions. Individual palace/co-star tails remain private contextual evidence, not unconditional L1.',prep+'supporting-cohort-b-source-followup/source-gaps.json'],
 [['dao_hoa','hong_loan'],'SOURCE_LIMITED','Existing private drafts retain unmaterialized/shared general scope; do not derive independent meanings or Han identity from the names.',prep+'supporting-five-knowledge/candidates.authored.json'],
 [['tu_phu','truc_phu','long_duc','phuc_duc'],'SOURCE_LIMITED','Shared Tu/Truc or Long/Phuc general subject and conditional TuDuc group; no individual allocation.',prep+'supporting-cohort-d-1/blocked.authored.json'],
 [['thien_la','dia_vong'],'SOURCE_LIMITED','Shared La/Vong T1 section3.57 cannot be silently split into two individual general meanings.',prep+'supporting-cohort-d-followup/README.md'],
 [['thien_khoi','thien_viet'],'SOURCE_LIMITED','Pair-scoped general/contextual text, source-defined Menh/Than two-star condition and school placement variants unresolved; no pair-to-individual duplication.',prep+'supporting-khoi-viet-c1/candidate.authored.json'],
 [['tieu_hao'],'SOURCE_LIMITED','Terse QianCai fragment lacks a resolved individual predicate; cannot infer financial loss or benefit.',prep+'supporting-hao-tang-bach-1/candidates.authored.json'],
 [['quan_phu_1ee7'],'BLOCKED_IDENTITY','Qing GuanFu/GuanFu gloss and T1 repeated QuanPhu roster name do not justify transfer from quan_phu_f9 or a catalog alias.',prep+'supporting-loc-ring-3/candidates.authored.json'],
 [['thien_khong'],'BLOCKED_IDENTITY','Classical TianKong versus engine natal-year ThienKhong and DiakHong identities/profile require explicit resolution; one REF001 placement hit is insufficient.','docs/knowledge/research/v3-f01-supporting-placement-audit/supporting-audit.json'],
 [['luu_ha'],'BLOCKED_DOMAIN','Individual T1 meaning exists, but retained Dinh/Canh/Tan natal-placement profile conflict remains OPEN. No default formula adoption or implementation change.','docs/knowledge/research/v3-luu-ha-source-authority/FINDINGS.md']
];
const dispositions=new Map();for(const [ids,state,blocker,evidence]of groups){if(!fs.existsSync(root+evidence))throw Error('MISSING_EVIDENCE:'+evidence);for(const id of ids){if(dispositions.has(id))throw Error('DUPLICATE_DISPOSITION');dispositions.set(id,{state,blocker,evidence});}}
const mainBaseline=execFileSync('git',['rev-parse','origin/main'],{cwd:root,encoding:'utf8'}).trim();
const mainArtifact=JSON.parse(execFileSync('git',['show',mainBaseline+':backend/src/knowledge/stars/supporting-star-release.v1.json'],{cwd:root,encoding:'utf8'}));
if(mainArtifact.libraryId!=='supporting-stars-v1'||!Array.isArray(mainArtifact.stars)||new Set(mainArtifact.stars.map(r=>r.starId)).size!==mainArtifact.stars.length)throw Error('MAIN_ARTIFACT');
const mainIds=new Set(mainArtifact.stars.map(r=>r.starId));
const rows=listCatalogStars().filter(s=>s.category==='phu_tinh').map(star=>{
 const old=historical.rows.find(r=>r.starId===star.starId),record=packet.records.find(r=>r.starId===star.starId);
 const entry=ledger.entries.find(e=>e.starId===star.starId),published=release.stars.find(r=>r.starId===star.starId)?.publication==='released';
 if(!old)throw Error('IDENTITY_NOT_AUDITED:'+star.starId);
 const gap=dispositions.get(star.starId);if(!record&&!gap)throw Error('MISSING_DISPOSITION:'+star.starId);
 return {starId:star.starId,nameVi:star.displayName,source:record?'LOCATORS_PINNED_NOT_AUTHENTICATED':gap.state,
  placement:{scope:'Retained source/profile audits; a single Ref001 match is not all-input verification.',classifications:old.placementClassifications,evidence:old.placementEvidence},
  l1Authored:record?'AUTHORED':old.packetReferences.some(r=>r.scope==='INDIVIDUAL_ID_REFERENCE'&&r.recordedFields?.status?.authoring==='AUTHORED')?'PRIVATE_DRAFT_SOURCE_LIMITED':'NO_SUPPORTED_INDIVIDUAL_L1',
  canonicalOnMain:mainIds.has(star.starId),canonicalOnBranch:Boolean(record),editorial:entry?.aiVerification.length?'SEE_CURRENT_LEDGER':'NOT_PERFORMED',released:published,
  blocker:record?(record.sourceEvidence?.fullOriginalReviewRequired?'BLOCKED_FULL_ORIGINAL_CONTEXT; REGISTERED_EDITORIAL_REVIEW_NOT_PERFORMED':'SEE_CANONICAL_RELEASE_AUDIT_AND_REGISTERED_REVIEW'):gap.blocker,
  evidence:record?{recordId:record.recordId,sourceRevision:record.sourceRevision,contentDigest:record.contentDigest}:gap.evidence,
  historicalInventoryReferences:old.stateEvidence,pr:mainIds.has(star.starId)?'MERGED_MAIN':null};
});
if(rows.length!==79||new Set(rows.map(r=>r.starId)).size!==79)throw Error('CATALOG');
const result={schema:'b3.supporting-current-completion/1',mainBaseline,historicalInventoryBaseline:historical.baseline,
 notice:'Engineering/source inventory only. No registered editorial review, historical source authentication, rights clearance or publication is inferred. Old task reservations superseded by the current completion assignment.',
 totals:{catalog:79,canonicalMain:mainIds.size,canonicalBranch:rows.filter(r=>r.canonicalOnBranch).length,newlyRegistered:rows.filter(r=>r.canonicalOnBranch&&!r.canonicalOnMain).length,released:rows.filter(r=>r.released).length,unregistered:rows.filter(r=>!r.canonicalOnBranch).length},rows};
const output=root+prep+'supporting-individual-successors/catalog-completion.json';const text=JSON.stringify(result,null,2)+'\n';
if(process.argv.includes('--check')){if(fs.readFileSync(output,'utf8')!==text)throw Error('STALE_MATRIX');}else fs.writeFileSync(output,text);
console.log(JSON.stringify(result.totals));
