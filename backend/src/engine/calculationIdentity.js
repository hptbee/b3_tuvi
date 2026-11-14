// Pure calculation provenance from an actual engine result, never a chart-position inference.
import {types} from 'node:util';
import {LUU_HA_TABLES} from './schoolProfile.js';

export const isKnownLuuHaTable = value => typeof value === 'string' && Object.hasOwn(LUU_HA_TABLES,value);

/** Internal trusted-producer boundary. A missing/unknown table is unidentified, never the current default. */
export function calculationIdentityFromProducer(producer) {
    if (!producer || typeof producer !== 'object' || types.isProxy(producer) || ![Object.prototype,null].includes(Object.getPrototypeOf(producer))) return Object.freeze({});
    const descriptor=Object.getOwnPropertyDescriptor(producer,'luuHaTable');
    return Object.freeze(descriptor && Object.hasOwn(descriptor,'value') && isKnownLuuHaTable(descriptor.value)
        ? {luuHaTable:descriptor.value} : {});
}

