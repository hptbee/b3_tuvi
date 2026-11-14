// Release audit (scripts/qa/audit-released.mjs): library-level checks run live; the HTTP/executor witness scan is
// verified through the committed report (regenerate/verify it with `node scripts/qa/audit-released.mjs --check`).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {runAudit,renderReport,frozenGrid,GRID_SHA256,REPORT_PATH,ROOT} from '../../scripts/qa/audit-released.mjs';

const report=readFileSync(path.join(ROOT,REPORT_PATH),'utf8').replaceAll('\r\n','\n');
const artifact=JSON.parse(readFileSync(path.join(ROOT,'backend/src/knowledge/v3Release/v3-release.v1.json'),'utf8'));
const releasedIds=artifact.candidates.filter(c=>c.publication==='released');

test('frozen grid is the 1152-chart grid of the H5 witnesses (hash-pinned)',()=>{
 const grid=frozenGrid();
 assert.equal(grid.length,1152);
 assert.equal(GRID_SHA256,'832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
});

test('live library-level audit: no CRITICAL or HIGH finding over every released record',async()=>{
 const a=await runAudit({fast:true,mainRef:'origin/main'});
 assert.equal(a.released,releasedIds.length);
 assert.ok(a.released>=104);
 assert.equal(a.rows.length,a.released);
 const bad=a.findings.filter(f=>f.severity==='CRITICAL'||f.severity==='HIGH');
 assert.deepEqual(bad,[]);
 for(const r of a.rows)for(const k of ['digest','ledger','report','profile','provenance'])assert.equal(r.checks[k],'ok',`${r.unitId} ${k}`);
});

test('a broken record would be reported: rendering marks FAIL rows and counts findings by severity',()=>{
 const a={rows:[{starId:'x',unitId:'U:1',digest:'a'.repeat(64),checks:{ledger:'FAIL'},notes:[]}],
  findings:[{severity:'CRITICAL',check:'ledger',record:'x',message:'m'}],released:1,withheld:[],main:{checked:false,detail:[],released:0,problems:0},
  witness:{grid:{charts:0},leakNeedles:0,boilerplate:0,leaks:0,servedUnknown:0,servedMismatch:0,extension:0,skipped:true},
  revisionCount:0,capability:true,acceptedBase:'0'.repeat(40),activeDecisions:[]};
 const text=renderReport(a,{auditBase:'b'.repeat(40),mainSha:'c'.repeat(40)});
 assert.match(text,/\| CRITICAL \| 1 \|/);
 assert.match(text,/defects found/);
 assert.match(text,/\| 1 \| U:1 \| `aaaaaaaaaaaa` \| FAIL \|/);
 assert.equal(renderReport(a,{auditBase:'b'.repeat(40),mainSha:'c'.repeat(40)}),text,'rendering is deterministic');
});

test('committed RELEASE_AUDIT.md covers every released record and records a full witness scan',()=>{
 assert.match(report,/origin\/feature\/chinhtinh\):\s*`[0-9a-f]{40}`/);
 assert.match(report,/origin\/main\):\s*`[0-9a-f]{40}`/);
 assert.match(report,/Frozen chart grid: 1152 charts/);
 assert.doesNotMatch(report,/SKIPPED/);
 const rows=report.split('\n').filter(l=>/^\| \d+ \| /.test(l));
 assert.equal(rows.length,releasedIds.length,'one per-record row for each released record');
 assert.ok(/Released records: \d+/.test(report));
 assert.equal(Number(report.match(/Released records: (\d+)/)[1]),releasedIds.length);
});

test('committed RELEASE_AUDIT.md records zero CRITICAL/HIGH and the exact supporting-star witness coverage',async()=>{
 // The full HTTP witness scan is only verified through the committed report, so the report itself must carry no
 // CRITICAL/HIGH finding, and its supporting-star coverage must equal what the artifact and effective packet imply.
 assert.match(report,/^\| CRITICAL \| 0 \|$/m);
 assert.match(report,/^\| HIGH \| 0 \|$/m);
 const {readV3Inputs}=await import('../scripts/buildV3Release.mjs');
 const {getStarById}=await import('../src/engine/starCatalog.js');
 const packet=new Map(JSON.parse(readV3Inputs().packet).records.map(r=>[r.starId,r]));
 const isSupporting=starId=>getStarById(starId)?.category!=='chinh_tinh';
 const cell=pc=>`${pc.starId}:${pc.palace}`;
 const releasedCells=new Set(releasedIds.filter(c=>isSupporting(c.publicContent.starId)).map(c=>cell(c.publicContent)));
 const withheld=artifact.candidates.filter(c=>c.publication!=='released').map(c=>packet.get(c.candidateId)?.publicContent);
 assert.ok(withheld.every(pc=>pc&&typeof pc.starId==='string'&&typeof pc.palace==='string'),'every withheld record has a star and palace');
 const withheldSupporting=withheld.filter(pc=>isSupporting(pc.starId));
 const cells=new Set([...releasedCells,...withheldSupporting.map(cell)]);
 const line=report.match(/supporting-star cells: (\d+) \(of which (\d+) from withheld supporting-star records only; withheld supporting-star records covered: (\d+)\); single-selection requests: (\d+)/);
 assert.ok(line,'witness line names the supporting-star coverage');
 const [cellCount,withheldOnly,withheldCovered,selections]=line.slice(1).map(Number);
 assert.deepEqual([cellCount,withheldOnly,withheldCovered],[cells.size,cells.size-releasedCells.size,withheldSupporting.length]);
 // Every cell is requested on every grid chart; a released supporting-star record witnessed only by the extension
 // search or an engine-control chart adds one confirmation request (its row is marked (ext)/(ctl)).
 const unitIdOf=c=>Buffer.from(c.candidateId.slice(4),'base64url').toString();
 const supportingUnits=new Set(releasedIds.filter(c=>isSupporting(c.publicContent.starId)).map(unitIdOf));
 const confirmed=report.split('\n').filter(l=>{const m=l.match(/^\| \d+ \| ([^ |]+) \|/);return m&&supportingUnits.has(m[1])&&/\((ext|ctl)\)/.test(l);}).length;
 const gridRequests=cells.size*frozenGrid().length;
 assert.ok(selections>=gridRequests&&selections<=gridRequests+confirmed,`single-selection requests ${selections} outside [${gridRequests}, ${gridRequests+confirmed}]`);
});
