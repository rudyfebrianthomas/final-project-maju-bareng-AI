import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { isSupportedMimeType } = require('../../src/middleware/upload');

describe('isSupportedMimeType', () => {
  it('accepts image, audio, and pdf mime types', () => {
    expect(isSupportedMimeType('image/png')).toBe(true);
    expect(isSupportedMimeType('image/webp')).toBe(true);
    expect(isSupportedMimeType('audio/mpeg')).toBe(true);
    expect(isSupportedMimeType('audio/wav')).toBe(true);
    expect(isSupportedMimeType('application/pdf')).toBe(true);
  });

  it('rejects unsupported or invalid mime types', () => {
    expect(isSupportedMimeType('text/plain')).toBe(false);
    expect(isSupportedMimeType('application/json')).toBe(false);
    expect(isSupportedMimeType('video/mp4')).toBe(false);
    expect(isSupportedMimeType('')).toBe(false);
    expect(isSupportedMimeType(null)).toBe(false);
    expect(isSupportedMimeType(undefined)).toBe(false);
  });
});
