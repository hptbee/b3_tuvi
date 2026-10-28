// Deterministic research summary; validates fixed source contracts first.
import {readFileSync,writeFileSync} from 'node:fs';
import {validate,deriveSummary} from './validate.mjs';
validate();
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const hd=read('huynh-de.authored.json'),tb=read('tai-bach.authored.json'),w=read('witnesses.authored.json');
const summary=deriveSummary(hd,tb,w);
writeFileSync(new URL('summary.generated.json',import.meta.url),JSON.stringify(summary,null,2)+'\n');
console.log('Research summary generated');
