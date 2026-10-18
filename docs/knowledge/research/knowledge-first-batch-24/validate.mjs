import fs from 'node:fs';
import {validatePacket} from '../knowledge-first-batch-22/validate.mjs';
import {validateInventory,checkSupporting} from './validate-inventory.mjs';
checkSupporting(JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-24/supporting-context-evidence.json','utf8')));
console.log(JSON.stringify({packet:validatePacket(24),inventory:validateInventory()}));
