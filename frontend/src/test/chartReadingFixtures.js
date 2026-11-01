// Empty public test envelope; contains no candidate, content, or authorization fixture.
import {PALACE_LABELS} from '../components/structuredAnalysisContract.js';
export function emptyChartReadings(){
 return {schema:'b3.v3-public-chart-readings/2',availability:'none_released',palaces:Object.keys(PALACE_LABELS).map(palaceId=>({palaceId,readings:[]})),
  formations:{availability:'withheld',interpretation:null,method:'NONE'},synthesis:{availability:'withheld',interpretation:null,method:'NONE'}};
}
