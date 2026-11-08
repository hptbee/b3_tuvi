// Validates the H5 packet: witness bytes regenerate, and every quoted source line is verbatim.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const here=dirname(fileURLToPath(import.meta.url));
execFileSync(process.execPath,[join(here,'witnesses/generate.mjs'),'--check'],{stdio:'inherit'});
const src=readFileSync(join(here,'../juan2-palace/foundational-family-packet/derived-juan2.txt'),'utf8');
assert.equal(createHash('sha256').update(src).digest('hex'),'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
const L=src.split(/\r?\n/);
for(const [n,t] of [[601,'若加羊陀火玲空劫殺忌主生子女有刑克'],[818,'先有本宮某星主刑克，又加惡殺的以刑克斷之'],[818,'太陽在陷宮主先克父，太陰星在陷宮主先克母'],[822,'太陽入廟無克，陷地克父'],[604,'日生最怕太陰臨']])assert(L[n-1].includes(t),`J2:${n} ${t}`);
const readme=readFileSync(join(here,'README.md'),'utf8');assert.match(readme,/AWAITING OWNER/);assert.doesNotMatch(readme,/\bADOPTED\b/);
console.log('h5 packet PASS');
