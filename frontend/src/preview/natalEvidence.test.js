// Synthetic codec/security controls, not natal interpretation expectations.
import {afterEach,expect,it,vi} from 'vitest';
import {gzipSync} from 'node:zlib';
import {decodeNatalWire} from './natalEvidence.js';
const encoded=value=>{const text=JSON.stringify(value);return {schemaVersion:'b3.natal-relation-wire/1',encoding:'gzip-base64',uncompressedBytes:new TextEncoder().encode(text).length,data:gzipSync(text).toString('base64')};};
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});
it('round-trips bounded Vietnamese/Chinese JSON without rewriting source text',async()=>{
 const fixture={kind:'SYNTHETIC_CODEC_ONLY',text:'Nguồn có điều kiện · 度數'};
 expect(JSON.stringify(await decodeNatalWire(encoded(fixture)))).toBe(JSON.stringify(fixture));
});
it('rejects unknown encoding/keys, malformed base64, dishonest lengths and oversized compressed input',async()=>{
 for(const edit of [w=>w.encoding='raw',w=>w.extra='private',w=>w.data='!bad',w=>w.uncompressedBytes=0,w=>w.uncompressedBytes=32769,
  w=>w.uncompressedBytes++,w=>w.uncompressedBytes--,w=>w.data='AAAA'.repeat(3000)]){
  const wire=encoded({kind:'SYNTHETIC_CODEC_ONLY'});edit(wire);await expect(decodeNatalWire(wire)).rejects.toThrow();
 }
});
it('bounds decoded bytes during streaming and rejects corrupt gzip or forbidden JSON structure',async()=>{
 const bomb=encoded({padding:'x'.repeat(100000)});bomb.uncompressedBytes=32*1024;
 await expect(decodeNatalWire(bomb)).rejects.toThrow(/limit/);
 const corrupt=encoded({kind:'SYNTHETIC_CODEC_ONLY'});corrupt.data='AAAA';await expect(decodeNatalWire(corrupt)).rejects.toThrow();
 await expect(decodeNatalWire(encoded({score:1}))).rejects.toThrow();
});
it('fails closed without native gzip support and cancels a stalled stream at its deadline',async()=>{
 const wire=encoded({kind:'SYNTHETIC_CODEC_ONLY'}),native=globalThis.DecompressionStream;
 vi.stubGlobal('DecompressionStream',undefined);await expect(decodeNatalWire(wire)).rejects.toThrow();
 vi.stubGlobal('DecompressionStream',native);
 const reader={read:()=>new Promise(()=>{}),cancel:vi.fn(async()=>{}),releaseLock:vi.fn()};
 vi.stubGlobal('ReadableStream',class{pipeThrough(){return {getReader:()=>reader};}});
 vi.useFakeTimers();const task=expect(decodeNatalWire(wire)).rejects.toThrow(/timeout/);await vi.advanceTimersByTimeAsync(2000);await task;
 expect(reader.cancel).toHaveBeenCalledTimes(1);expect(reader.releaseLock).toHaveBeenCalledTimes(1);
});
