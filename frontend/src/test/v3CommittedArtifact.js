// Counts and records derived from the committed V3 release artifact, so tests never hard-code them.
import {readFileSync} from 'node:fs';
import {fileURLToPath, URL as NodeURL} from 'node:url';

export const committedArtifact = JSON.parse(readFileSync(fileURLToPath(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json', import.meta.url)), 'utf8'));
export const committedReleased = committedArtifact.candidates.filter(c => c.publication === 'released');
export const committedReleasedCount = committedReleased.length;
export const committedTotalCount = committedArtifact.candidates.length;
