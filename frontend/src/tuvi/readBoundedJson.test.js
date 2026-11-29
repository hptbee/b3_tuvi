import { describe, expect, it, vi } from 'vitest';
import { readBoundedJson } from './readBoundedJson.js';

const streamResponse = reader => ({ body: { getReader: () => reader } });

describe('readBoundedJson', () => {
  it('measures UTF-8 bytes at the limit in both streaming and text fallback', async () => {
    const json = JSON.stringify({ text: 'Tử Vi' });
    const bytes = new TextEncoder().encode(json);
    const reader = { read: vi.fn().mockResolvedValueOnce({ done: false, value: bytes }).mockResolvedValueOnce({ done: true }), releaseLock: vi.fn(), cancel: vi.fn() };
    await expect(readBoundedJson(streamResponse(reader), bytes.length)).resolves.toEqual({ text: 'Tử Vi' });
    expect(reader.releaseLock).toHaveBeenCalledOnce();
    await expect(readBoundedJson({ text: async () => json }, bytes.length)).resolves.toEqual({ text: 'Tử Vi' });
    await expect(readBoundedJson({ text: async () => json }, bytes.length - 1)).rejects.toThrow('Response limit');
  });

  it('rejects an oversized declared body before obtaining its stream', async () => {
    const getReader = vi.fn();
    await expect(readBoundedJson({ headers: { get: () => '11' }, body: { getReader } }, 10)).rejects.toThrow('Response limit');
    expect(getReader).not.toHaveBeenCalled();
  });

  it('cancels an oversized stream and releases its lock', async () => {
    const reader = { read: vi.fn().mockResolvedValue({ done: false, value: new Uint8Array(11) }), cancel: vi.fn(), releaseLock: vi.fn() };
    await expect(readBoundedJson(streamResponse(reader), 10)).rejects.toThrow('Response limit');
    expect(reader.cancel).toHaveBeenCalledOnce();
    expect(reader.releaseLock).toHaveBeenCalledOnce();
  });

  it('releases the lock when reading or cancellation fails', async () => {
    const reader = { read: vi.fn().mockRejectedValue(new Error('read failed')), cancel: vi.fn(), releaseLock: vi.fn() };
    await expect(readBoundedJson(streamResponse(reader), 10)).rejects.toThrow('read failed');
    expect(reader.releaseLock).toHaveBeenCalledOnce();
    reader.read.mockResolvedValue({ done: false, value: new Uint8Array(11) });
    reader.cancel.mockRejectedValue(new Error('cancel failed'));
    await expect(readBoundedJson(streamResponse(reader), 10)).rejects.toThrow('cancel failed');
    expect(reader.releaseLock).toHaveBeenCalledTimes(2);
  });
});
