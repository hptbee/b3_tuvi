import test from'node:test';import assert from'node:assert/strict';import{readFileSync}from'node:fs';
import{build,classify,brightnessClass,calendar,context}from'./build.mjs';import{validate}from'./validate.mjs';import{DIR,read,file,json,checkSpans,checkPins,sha}from'./common.mjs';import{hlinh,markers,horse,period,smallPeriod,carrier,carrierPlacement}from'./derive.mjs';import{capture}from'./compare-external.mjs';import{verifyPdf}from'./verify-pdf.mjs';
const rules=read(DIR+'/rules.authored.json'),fixtures=read(DIR+'/fixtures.authored.json'),base=build();
test('complete source/fixture/result validation',()=>assert.equal(validate(base).rows,845));
for(const[key,value]of [['method','SCORE'],['publication','RELEASED'],['executionAuthorization','APPROVED'],['f01','F01_COMPLETE']])test('reject false promotion '+key,()=>{const d=structuredClone(base);d[key]=value;assert.throws(()=>validate(d));});
for(const id of ['D-1','D-3'])test('reject owner selection '+id,()=>{const d=structuredClone(base);d.ownerDecisions[id]='APPROVED';assert.throws(()=>validate(d));});
for(const status of ['MATCH','SCHOOL_VARIANT','UNRESOLVED'])test('reject falsified comparison '+status,()=>{const d=structuredClone(base);const row=d.rows.find(r=>r[3]==='NOT_VERIFIED');row[3]=status;assert.throws(()=>validate(d));});
test('reject altered independent expected fact',()=>{const d=structuredClone(base);d.rows[0][4]=0;assert.throws(()=>validate(d));});
test('reject external capture agreement fabricated',()=>{const d=structuredClone(base);d.crossImplementation[0].external=0;assert.throws(()=>validate(d));});
test('source corruption is detected',()=>{const s=read(DIR+'/sources.authored.json');s[0].sha256='0'.repeat(64);assert.throws(()=>checkSpans(s));});
test('source line shift is detected',()=>{const s=read(DIR+'/sources.authored.json');s[0].startLine++;assert.throws(()=>checkSpans(s));});
test('stale input pin fails closed',()=>assert.throws(()=>checkPins([{path:DIR+'/rules.authored.json',sha256:'0'.repeat(64)}])));
test('path traversal fails closed',()=>assert.throws(()=>file('docs/../backend/src/engine/tuviRules.mjs')));
test('duplicate pin rejected',()=>{const p=read(DIR+'/evidence/input-pins.json')[0];assert.throws(()=>checkPins([p,p]));});
for(const f of fixtures)test('literal hand controls '+f.id,()=>{const a=context(f),h=read(DIR+'/evidence/hand-controls.json').find(h=>h.fixtureId===f.id);const t=hlinh(a,rules,'T1_LITERAL');assert.deepEqual([t.hoa_tinh,t.linh_tinh],h.t1Hlinh);assert.equal(horse(a,rules),h.thienMa);assert.deepEqual(markers(a,rules).tuan,h.tuan);});
for(const branch of [0,1,2,3])test('full twelve-hour ring wraps with source-bound direction group '+branch,()=>{for(const sex of ['male','female'])for(let hourIndex=0;hourIndex<12;hourIndex++){const f={stem:branch%2,branch,hourIndex,sex},h=hlinh(f,rules,'T1_LITERAL'),g=rules.yearGroups.findIndex(g=>g.includes(branch)),starts=rules.profiles[0].hlinhStarts[g],fw=(sex==='male')===(f.stem%2===0);const move=(b,steps)=>{let p=b;for(let n=0;n<Math.abs(steps);n++)p=(p+(steps<0?11:1))%12;return p;};assert.equal(h.hoa_tinh,move(starts[0],fw?hourIndex:-hourIndex));assert.equal(h.linh_tinh,move(starts[1],fw?-hourIndex:hourIndex));}});
test('Ref001 Ngọ cannot discriminate reverse vs forward',()=>{const f=context(fixtures[0]);assert.equal(hlinh(f,rules,'T1_LITERAL').hoa_tinh,hlinh(f,rules,'MODERN_FORWARD_CANDIDATE').hoa_tinh);});
test('F12 actual Sửu input discriminates direction',()=>{const f=context(fixtures[1]);assert.equal(hlinh(f,rules,'T1_LITERAL').hoa_tinh,2);assert.equal(hlinh(f,rules,'MODERN_FORWARD_CANDIDATE').hoa_tinh,4);});
test('female control reverses signed directions, not year group',()=>{const a=hlinh(context(fixtures[5]),rules,'T1_LITERAL'),b=hlinh(context(fixtures[9]),rules,'T1_LITERAL');assert.deepEqual(a.trace.starts,b.trace.starts);assert.deepEqual(a.trace.directions,[-1,1]);assert.deepEqual(b.trace.directions,[1,-1]);});
for(const [stem,branch,expected]of [[0,0,[10,11]],[0,2,[0,1]],[0,4,[2,3]],[0,6,[4,5]],[0,8,[6,7]],[0,10,[8,9]]])test('all six legal Giáp decades '+branch,()=>assert.deepEqual(markers({stem,branch,hourIndex:1,sex:'male'},rules).tuan,expected));
test('actual adjacent Tet inputs change year group and markers',()=>{const a=context(fixtures[7]),b=context(fixtures[8]);assert.equal(a.lunar.year,1993);assert.equal(b.lunar.year,1994);assert.deepEqual(markers(a,rules).tuan,[10,11]);assert.deepEqual(markers(b,rules).tuan,[8,9]);assert.deepEqual(markers(a,rules).triet,[0,1]);assert.deepEqual(markers(b,rules).triet,[8,9]);});
for(const patch of [{stem:undefined},{branch:-1},{hourIndex:12},{hourIndex:1.5},{sex:'unknown'},{stem:0,branch:1}])test('invalid operand '+json(patch),()=>assert.throws(()=>hlinh({...context(fixtures[0]),...patch},rules,'T1_LITERAL'),/INPUT_NOT_EVALUABLE/));
test('unknown school never defaults',()=>assert.throws(()=>hlinh(context(fixtures[0]),rules,'UNKNOWN'),/SOURCE_AMBIGUOUS/));
test('missing carrier remains null placement, not false absence',()=>assert.equal(carrierPlacement(null,'thien_phu'),null));
test('unknown source carrier never resolves to engine identity',()=>assert.throws(()=>carrier({},'UNKNOWN',0),/SOURCE_AMBIGUOUS/));
test('boundary core remains blocked instead of engine-filled',()=>{const f=context(fixtures[7]);assert.equal(f.core,null);assert.throws(()=>period(f,f.core),/NOT_VERIFIED/);});
test('small-period source age1 starts and age12 direction retained',()=>{const a=smallPeriod(context(fixtures[0]),rules),b=smallPeriod(context(fixtures[9]),rules);assert.deepEqual(a[0],{nominalAge:1,branch:7});assert.deepEqual(a[11],{nominalAge:12,branch:6});assert.deepEqual(b[0],{nominalAge:1,branch:1});assert.deepEqual(b[11],{nominalAge:12,branch:2});});
for(const fact of ['thien_ma','tuan','dai_han'])test('F01-R1 wrong '+fact+' must be MISMATCH',()=>assert.equal(classify(2,9),'MISMATCH'));
test('arbitrary wrong result cannot hide among school alternatives',()=>assert.equal(classify(2,9,{variants:[2,4]}),'MISMATCH'));
test('evidenced alternative remains school variant',()=>assert.equal(classify(2,4,{variants:[2,4]}),'SCHOOL_VARIANT'));
test('conflicting source remains ambiguous even when table matches',()=>assert.equal(classify([6,7],[6,7],{ambiguous:true}),'SOURCE_AMBIGUOUS'));
test('unverified data never becomes passing comparison',()=>assert.equal(classify(null,2),'NOT_VERIFIED'));
test('missing external installation is blocked, not a replay pass',()=>assert.throws(()=>capture(),/BLOCKED_EXTERNAL/));
test('missing PDF is blocked, not a source pass',()=>assert.throws(()=>verifyPdf(),/BLOCKED_PDF/));
test('independent derivation cannot import backend engine or observations',()=>{for(const name of ['derive.mjs','../v3-p3-source-fixture-verification/derive.mjs']){const text=readFileSync(new URL(name,import.meta.url),'utf8');assert.doesNotMatch(text,/\bimport\b.*(?:backend|engine-observed|observe-engine)/);}const b=file(DIR+'/build.mjs');assert.doesNotMatch(b,/import.*backend\/src/);assert.match(b,/backend\/test\/fixtures\/b3Utc7References/);});

test('F01-R2 moved Thiên Phủ retaining B cannot pass at Dậu anchor',()=>assert.equal(brightnessClass(9,{branch:10,grade:'B'},'B',['B','V']),'MISMATCH'));
test('matching brightness requires same independently derived anchor',()=>assert.equal(brightnessClass(9,{branch:9,grade:'B'},'B',['B','V']),'MATCH'));

// SYNTHETIC_MUTATION: observations altered in memory only, never claimed natal fixtures.
function mutateEngine(change){const e=read(DIR+'/evidence/engine-observed.json');change(e.fixtures[0]);return build({engineObservation:e});}
function move(e,id,to){const source=e.palaces.find(p=>p.stars.some(s=>s.id===id));const i=source.stars.findIndex(s=>s.id===id);e.palaces.find(p=>p.branch===to).stars.push(source.stars.splice(i,1)[0]);}
test('wrong actual-observation Thiên Mã cannot become school variant',()=>{const d=mutateEngine(e=>move(e,'thien_ma',0));assert.equal(d.rows.find(r=>r[0]==='REF001'&&r[1]==='thien_ma')[3],'MISMATCH');});
test('wrong actual-observation Tuần cannot become school variant',()=>{const d=mutateEngine(e=>{e.palaces.find(p=>p.branch===10).isTuan=false;e.palaces.find(p=>p.branch===0).isTuan=true;});assert.equal(d.rows.find(r=>r[0]==='REF001'&&r[1]==='tuan')[3],'MISMATCH');});
test('wrong actual-observation Đại hạn cannot become school variant',()=>{const d=mutateEngine(e=>e.palaces.find(p=>p.branch===9).daiHan++);assert.equal(d.rows.find(r=>r[0]==='REF001'&&r[1]==='dai_han_label_9')[3],'MISMATCH');});
test('unsupported Hỏa branch cannot become school variant',()=>{const d=mutateEngine(e=>move(e,'hoa_tinh',0));assert.equal(d.rows.find(r=>r[0]==='REF001'&&r[1]==='hoa_tinh')[3],'MISMATCH');});
test('moved Phủ retaining B cannot pass a grade row at old natal branch',()=>{const d=mutateEngine(e=>move(e,'thien_phu',10));const row=d.rows.find(r=>r[0]==='REF001'&&r[1]==='brightness_thien_phu'&&r[2]==='T1');assert.equal(row[3],'MISMATCH');assert.equal(row[4].branch,9);assert.equal(row[5].branch,10);assert.equal(row[5].display,'B');});

test('F01-R3 Canh Ming Kỵ is Thiên Tướng Ngọ6, not Mão3',()=>{const row=base.rows.find(r=>r[0]==='CANH-PROFILE'&&r[1]==='tu_hoa_branch_3'&&r[2]==='MING_W1_AI');assert.equal(row[4],6);assert.equal(row[5],9);});
