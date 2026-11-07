// Counts and records derived from the committed V3 release artifact, so tests never hard-code them.
import {readFileSync} from 'node:fs';
import {fileURLToPath, URL as NodeURL} from 'node:url';

export const committedArtifact = JSON.parse(readFileSync(fileURLToPath(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json', import.meta.url)), 'utf8'));
export const committedReleased = committedArtifact.candidates.filter(c => c.publication === 'released');
export const committedReleasedCount = committedReleased.length;
export const committedTotalCount = committedArtifact.candidates.length;
// Released in the artifact but declared under D-8 (D8-REG), which the pinned D-8a-only authority base does not carry: the runtime keeps it authorized but never serves it (it can only be undetermined), so it has no rendering witness yet.
export const committedUnservedIds = Object.freeze(['v3u-TTM6bWVuaDp0aGllbl9jbzowM2E']);
