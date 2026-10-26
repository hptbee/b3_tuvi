import { fetchLocalPreview } from './localProvider.js';
import { adaptPalacePreview } from '../tuvi/v3PalacePreview.js';
export default async function localPalaceProvider(args) {
  const model = adaptPalacePreview(await fetchLocalPreview(args),args.selection);
  if (model.state !== 'ready') throw new Error('Invalid palace response');
  return model;
}
