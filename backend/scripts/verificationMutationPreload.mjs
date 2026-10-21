import { register } from 'node:module';
if (!process.env.B3_VERIFICATION_MUTATION) throw new Error('Missing explicit verification mutation');
register('./verificationMutationHook.mjs', import.meta.url, { data: JSON.parse(process.env.B3_VERIFICATION_MUTATION) });
