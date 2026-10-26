import { V3_PREVIEW_HOST_IDS } from '../tuvi/v3PreviewHostIds';
/* global __V3_LOCAL_PREVIEW__, __V3_REAL_TRANSPORT__ */
import { CONTEXT_STAR_NAMES } from '../tuvi/publicStarIdentities';
import { functionPalaceId } from '../tuvi/contextualInterpretations';
import { committedRevision } from './committedRevision';
import useV3PreviewResource from './useV3PreviewResource';
import V3InterpretationPanel from './V3InterpretationPanel';
import realLocalProvider from './localProvider';

// Only loaded by the special loopback-only Vite workflow. No file ships by default.
// Developers may supply an authorized provider in this ignored local file.
const localProviders = import.meta.glob('/.v3-preview/provider.js', { eager: true, import: 'default' });
const localProvider = localProviders['/.v3-preview/provider.js'];
const MAIN_IDS = V3_PREVIEW_HOST_IDS;
function SelectedPreview({ star, palace, context, selection }) {
  const resource = useV3PreviewResource(selection, { chart: context.chartData, input: context.userInfo }, context.provider ?? localProvider ?? (__V3_REAL_TRANSPORT__ ? realLocalProvider : undefined));
  return <V3InterpretationPanel enabled selection={selection} star={star} palace={palace} resource={resource} />;
}
export default function InternalV3Inspector({ star, palace, context }) {
  if (!__V3_LOCAL_PREVIEW__ || !import.meta.env.DEV || import.meta.env.MODE !== 'internal-preview' || !context?.chartData
    || !MAIN_IDS.has(star?.starId) || CONTEXT_STAR_NAMES[star.starId] !== star.name || !functionPalaceId(palace)) return null;
  const selection = { chartId: committedRevision(context.chartData, context.userInfo), starId: star.starId, palaceId: functionPalaceId(palace) };
  // Reset resource/disclosure state even when a rapid A → B → A switch revisits an old key.
  return <SelectedPreview key={`${selection.chartId}:${selection.starId}:${selection.palaceId}`} selection={selection} star={star} palace={palace} context={context} />;
}
