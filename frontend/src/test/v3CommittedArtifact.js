// Counts and records derived from the committed V3 release artifact, so tests never hard-code them.
import {readFileSync} from 'node:fs';
import {fileURLToPath, URL as NodeURL} from 'node:url';
import {V3_COMMITTED_UNSERVED} from '../../../backend/test/fixtures/v3CommittedRelease.mjs';

export const committedArtifact = JSON.parse(readFileSync(fileURLToPath(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json', import.meta.url)), 'utf8'));
export const committedReleased = committedArtifact.candidates.filter(c => c.publication === 'released');
export const committedReleasedCount = committedReleased.length;
export const committedTotalCount = committedArtifact.candidates.length;
// Released in the artifact but not served by the runtime (declared under a decision the pinned authority bases do not carry): the
// AUTHORITY_V2-cited decisions-2 records while V3_DOMAIN_AUTHORITY_V2_BASE is null. Taken from the backend regression fixture, which the
// coverage matrix cross-checks against the artifact, so the frontend never keeps a second hand-written list.
export const committedUnservedIds = Object.freeze([...V3_COMMITTED_UNSERVED]);

export const committedAuthorizedReleased = committedReleased.filter(c => !committedUnservedIds.includes(c.candidateId));
export const committedAuthorizedReleasedCount = committedAuthorizedReleased.length;
