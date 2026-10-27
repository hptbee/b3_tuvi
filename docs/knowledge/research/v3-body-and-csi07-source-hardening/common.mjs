import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export {ROOT,file,read,sha,json,pointer,sourceText} from '../v3-p7-temporal-domain/common.mjs';
export const HERE=dirname(fileURLToPath(import.meta.url));
export const local=n=>JSON.parse(readFileSync(resolve(HERE,n),'utf8'));
