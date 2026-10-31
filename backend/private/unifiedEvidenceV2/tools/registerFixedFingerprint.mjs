// Regression-only: `node --import <this file> ...` pins the software fingerprint (see fixedFingerprintHooks.mjs).
import {register} from 'node:module';
register(new URL('./fixedFingerprintHooks.mjs', import.meta.url));
