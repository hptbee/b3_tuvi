import {validatePacket} from '../knowledge-first-batch-18/validate.mjs';
import {validateInventory} from './validate-inventory.mjs';
console.log(JSON.stringify({checkpoint:validatePacket(20),inventory:validateInventory()}));
