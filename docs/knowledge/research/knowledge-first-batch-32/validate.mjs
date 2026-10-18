import {validatePacket} from '../knowledge-first-batch-31/validate.mjs';import {validatePreflight} from './validate-preflight.mjs';
console.log(JSON.stringify({packet:validatePacket(32),preflight:validatePreflight()}));
