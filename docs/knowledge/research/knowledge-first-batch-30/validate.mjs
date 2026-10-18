import {validatePacket} from '../knowledge-first-batch-25/validate.mjs';import {validateInventory,validateSupplement} from './validate-inventory.mjs';
console.log(JSON.stringify({packet:validatePacket(30),inventory:validateInventory(),supplement:validateSupplement()}));
