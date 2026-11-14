// Private calculation provenance from an actual engine result, never a chart-position inference.
import {hourBranchIndex} from '../../../engine/hourBranch.js';
import {calculationIdentityFromProducer} from '../../../engine/calculationIdentity.js';
import {LOCAL_PROFILE} from './natalCast.js';

export {isKnownLuuHaTable,calculationIdentityFromProducer} from '../../../engine/calculationIdentity.js';

/** Internal cast sidecar. The normalized chart remains byte-for-byte in its existing public shape. */
export function chartRefForCast(cast) {
    return Object.freeze({...LOCAL_PROFILE,hourBranch:hourBranchIndex(cast.normalizedChart.input.hour),
        ...calculationIdentityFromProducer(cast.tuviInfo)});
}
