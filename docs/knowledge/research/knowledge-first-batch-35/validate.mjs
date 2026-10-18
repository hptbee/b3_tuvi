import {validatePacket} from '../knowledge-first-batch-34/validate.mjs';import {validateRecovery} from './validate-recovery.mjs';
console.log(JSON.stringify({packet:validatePacket(35),recovery:validateRecovery()}));
