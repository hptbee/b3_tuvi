import fs from 'node:fs';
import {validatePacket} from '../knowledge-first-batch-25/validate.mjs';
import {checkMethod} from './validate-method.mjs';
const methods=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-28/supporting-context-evidence.json','utf8'));checkMethod(methods,28);
console.log(JSON.stringify({packet:validatePacket(28),documentationFindings:methods.findings.length}));
