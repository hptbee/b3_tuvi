import {fetchLocalPreview} from './localProvider.js';
import {adaptChartPreview} from '../tuvi/v3ChartPreview.js';
export default async function localChartProvider(args){
 const data=await fetchLocalPreview(args),model=await adaptChartPreview(data,args.selection);
 if(model.state!=='ready')throw Error('Invalid chart response');
 // Shared resource hook verifies the wire DTO again before retaining it; do not return the expanded presentation model.
 return data;
}
