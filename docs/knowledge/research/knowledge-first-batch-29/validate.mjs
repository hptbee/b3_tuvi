import fs from 'node:fs';import {validatePacket} from '../knowledge-first-batch-25/validate.mjs';import {checkMethod} from '../knowledge-first-batch-28/validate-method.mjs';import {checkFormations,checkEngineeringRead} from './validate-formations.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-29',read=p=>JSON.parse(fs.readFileSync(`${dir}/${p}`,'utf8'));
checkMethod(read('relation-evidence.json'),29);checkFormations(read('formation-evidence.json'));checkEngineeringRead(read('engineering-read-evidence.json'));
console.log(JSON.stringify({packet:validatePacket(29),formations:6,crossPalaceRelations:6}));
