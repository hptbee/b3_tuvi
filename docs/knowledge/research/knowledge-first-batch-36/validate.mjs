import {validatePacket} from '../knowledge-first-batch-34/validate.mjs';import {validateRecovery} from '../knowledge-first-batch-35/validate-recovery.mjs';import {validatePreflight} from './validate-preflight.mjs';
console.log(JSON.stringify({packet:validatePacket(36),recovery:validateRecovery(),preflight:validatePreflight()}));
