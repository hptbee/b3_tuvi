// Source-comparative, controlled natal operands. Neither authenticated golden charts nor domain adoption.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import evidence from './fixtures/supportingIdentityEvidence.json' with {type:'json'};
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {getStarById,resolveStar} from '../src/engine/starCatalog.js';
import {normalizeChart} from '../src/engine/normalizeChart.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {defaultSupportingStarRelease} from '../src/knowledge/stars/supportingStarRelease.js';
import {SUPPORTING_TANBIEN_PAIRS_1} from '../src/knowledge/stars/supportingRegistrations.js';
const hash=s=>createHash('sha256').update(s).digest('hex');
const wrap=n=>((n-1)%12+12)%12+1;
const at=(c,n)=>findStarOnChart(c.boxes,n).map(s=>s.index);
const chart=(stem=0,year=1,day=1,month=1,hour=1,gender=1,leap=false)=>calculateTuVi(stem,year,day,month,hour,gender,leap);

test('source spans and whole captures remain exact; textual family does not imply authentication',()=>{
 for(const p of evidence.pins){const lf=fs.readFileSync(new URL('../../'+p.path,import.meta.url),'utf8').replaceAll('\r\n','\n');assert.equal(hash(lf),p.fullFileLfSha256,p.id);assert.equal(hash(lf.split('\n').slice(p.startLine-1,p.endLine).join('\n')),p.lfSha256,p.id);assert.equal(p.sourceAuthentication,'UNRESOLVED');}
});
test('year-based Thiên Không and hour-based Địa Không keep separate identities at all twelve year/hour positions',()=>{
 for(let y=1;y<=12;y++)for(let h=1;h<=12;h++)for(const sex of [1,-1]){
  const c=chart((y-1)%2,y,8,4,h,sex),sky=wrap(y+1),earth=wrap(12-(h-1));
  assert.deepEqual(at(c,'Thiên Không'),[sky]);assert.deepEqual(at(c,'Địa Không'),[earth]);
  const n=normalizeChart({tuviInfo:c,lunarInfo:{canIndex:(y-1)%2,chiIndex:y}}),positions=id=>n.palaces.flatMap(p=>p.stars.filter(s=>s.starId===id).map(()=>p.branchId));
  assert.deepEqual(positions('thien_khong'),[sky]);assert.deepEqual(positions('dia_khong'),[earth]);
  if(sky===earth)assert.equal(n.palaces.find(p=>p.branchId===sky).stars.filter(s=>['thien_khong','dia_khong'].includes(s.starId)).length,2);
 }
 for(const raw of ['天空','地空','天貴','Thiên Không cổ'])assert.equal(resolveStar(raw).status,'unknown','a historical name cannot grant an automatic engine alias');
 assert.equal(resolveStar('Thiên Không').starId,'thien_khong');assert.equal(resolveStar('Địa Không').starId,'dia_khong');
});
test('Khôi/Việt retains the literal modern stem rows and the separate Tân Biên Canh alternative',()=>{
 assert.deepEqual(evidence.khoiViet.tanBien.flatMap((v,i)=>JSON.stringify(v)!==JSON.stringify(evidence.khoiViet.currentModern[i])?[i]:[]),[6]);
 assert.deepEqual(evidence.khoiViet.tanBien[6],[7,3]);assert.deepEqual(evidence.khoiViet.currentModern[6],[2,8]);
 for(let stem=0;stem<10;stem++)for(const hour of [1,12])for(const month of [1,12]){
  const c=chart(stem,stem%2+1,16,month,hour);assert.deepEqual([at(c,'Thiên Khôi')[0],at(c,'Thiên Việt')[0]],evidence.khoiViet.currentModern[stem]);
 }
});
test('Thiên Quý current reverse/retreat convention remains one of two source readings, never a resolved source claim',()=>{
 for(const f of evidence.quyControls){const c=chart(0,1,f.day,1,f.hour);assert.deepEqual(at(c,'Thiên Quý'),[f.expectedEngine]);assert.notDeepEqual(at(c,'Thiên Quý'),[f.absoluteRetreat]);}
 // Independent inclusive-count arithmetic from §8.13: retrace the preceding reverse traversal (+1) versus absolute branch decrement (-1).
 for(let hour=1;hour<=12;hour++)for(let day=1;day<=30;day++){
  const khuc=wrap(5+hour-1),end=wrap(khuc-(day-1)),c=chart(0,1,day,1,hour);
  assert.deepEqual(at(c,'Thiên Quý'),[wrap(end+1)]);assert.notEqual(wrap(end+1),wrap(end-1));
 }
});
test('modern missing-star month tables remain unadmitted proposals and cannot create catalog or chart identities',()=>{
 const expected={thien_vu:[6,9,3,12,6,9,3,12,6,9,3,12],thien_nguyet:[11,6,5,3,8,4,12,8,3,7,11,3],am_sat:[3,1,11,9,7,5,3,1,11,9,7,5]};
 for(const p of evidence.proposals){assert.deepEqual(p.expected,expected[p.starId]);assert.equal(p.engineAdmission,'BLOCKED_SOURCE_PROFILE');assert.equal(getStarById(p.starId),null);assert.equal(resolveStar(p.nameVi).status,'unknown');for(let month=1;month<=12;month++)assert.deepEqual(at(chart(0,1,1,month),p.nameVi),[]);}
 assert.equal(evidence.calculationChanges,0);
});
test('uncertain or invalid solar input never certifies a source/meaning; leap convention does not change year/hour identity',()=>{
 assert.equal(castLocalChart({year:1967,month:7,day:20,hour:0,gender:1}).calendar.certainty,'BOUNDARY_UNCERTAIN');
 assert.throws(()=>castLocalChart({year:2023,month:2,day:30,hour:0,gender:1}),/INVALID_BIRTH_INPUT/);
 for(const day of [14,15,16]){const a=chart(0,1,day,12,12,1,true),b=chart(0,1,day,12,12);for(const n of ['Thiên Không','Địa Không','Thiên Khôi','Thiên Việt','Thiên Quý'])assert.deepEqual(at(a,n),at(b,n));}
 for(const id of ['thien_vu','thien_nguyet','am_sat'])assert.equal(defaultSupportingStarRelease.entry(id),null,'placement/legacy catalog never expands the published knowledge library');
 // Thiên Quý, Hồng Loan and Thiên Khốc are in the library only through their explicit Tân Biên pairs registration, and serve
 // exactly the committed release artifact's publication state, never something derived from placement.
 const served=JSON.parse(fs.readFileSync(new URL('../src/knowledge/stars/supporting-star-release.v1.json',import.meta.url),'utf8')).stars;
 for(const id of ['thien_quy','hong_loan','thien_khoc']){assert.ok(SUPPORTING_TANBIEN_PAIRS_1.ids.includes(id),id);const star=served.find(s=>s.starId===id),e=defaultSupportingStarRelease.entry(id);assert.equal(e.publication.state,star.publication,id);if(star.publication==='released')assert.deepEqual(e.content,star.publicContent,id);else assert.equal(Object.hasOwn(e,'content'),false,id);}
});
