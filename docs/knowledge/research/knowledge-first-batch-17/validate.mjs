import {validatePacket} from '../knowledge-first-batch-13/validate.mjs';
import {validateInventory} from './validate-inventory.mjs';
console.log(JSON.stringify({checkpoint:validatePacket(17),inventory:validateInventory()}));
