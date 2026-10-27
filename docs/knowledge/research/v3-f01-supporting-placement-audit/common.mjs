import {readFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
export {ROOT,file,read,sha,json,sourceText,pointer} from '../v3-p7-temporal-domain/common.mjs';
export const HERE=dirname(fileURLToPath(import.meta.url)),DIR='docs/knowledge/research/v3-f01-supporting-placement-audit';
export const local=n=>JSON.parse(readFileSync(resolve(HERE,n),'utf8'));
