// Counts and records derived from the committed V3 release artifact, so tests never hard-code them.
import {readFileSync} from 'node:fs';
import {fileURLToPath, URL as NodeURL} from 'node:url';

export const committedArtifact = JSON.parse(readFileSync(fileURLToPath(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json', import.meta.url)), 'utf8'));
export const committedReleased = committedArtifact.candidates.filter(c => c.publication === 'released');
export const committedReleasedCount = committedReleased.length;
export const committedTotalCount = committedArtifact.candidates.length;
// Declared RELEASED under D-8, absent from the pinned D-8a-only accepted authority base.
// It is excluded from runtime authorization; artifact release is a separate observation.
export const committedUnservedIds = Object.freeze(['v3u-TTM6bWVuaDp0aGllbl9jbzowM2E']);

export const committedAuthorizedReleased = committedReleased.filter(c => !committedUnservedIds.includes(c.candidateId));
export const committedAuthorizedReleasedCount = committedAuthorizedReleased.length;
