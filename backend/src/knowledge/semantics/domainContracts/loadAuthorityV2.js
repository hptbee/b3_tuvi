// Filesystem entry point for the AUTHORITY_V2 lane (authorityV2.js). Wired into v3Runtime.js through V3_DOMAIN_AUTHORITY_V2_BASE (on since #600).
// Reads through loadAuthority.js fileReader (confined to `root`); never writes. Options other than trustedBase / v1Capability close
// the lane (V2_UNKNOWN_OPERAND); there is no environment variable, flag or request field that selects or opens a lane.
import { fileReader, repositoryRoot } from './loadAuthority.js';
import { resolveDomainContractAuthorityV2 } from './authorityV2.js';

export function loadDomainContractAuthorityV2(root = repositoryRoot(), now = Date.now(), options = {}) {
    const given = options !== null && typeof options === 'object' && !Array.isArray(options) ? options : { invalidOptions: options };
    // readText / now are fixed here; a caller-supplied reader or clock is an unknown operand, not an override.
    const refused = Object.hasOwn(given, 'readText') || Object.hasOwn(given, 'now') ? { refusedOperand: true } : {};
    const { readText: _r, now: _n, ...rest } = given;
    return resolveDomainContractAuthorityV2({ ...rest, ...refused, readText: fileReader(root), now });
}
