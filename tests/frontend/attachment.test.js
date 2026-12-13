// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getAttachmentType } from '../../public/js/utils/attachment.js';
import { ATTACHMENT_TYPES } from '../../public/js/constants/chat.js';

describe('getAttachmentType', () => {
  it('classifies image, audio, and pdf files', () => {
    expect(getAttachmentType({ type: 'image/png' })).toBe(ATTACHMENT_TYPES.image);
    expect(getAttachmentType({ type: 'audio/mpeg' })).toBe(ATTACHMENT_TYPES.audio);
    expect(getAttachmentType({ type: 'application/pdf' })).toBe(ATTACHMENT_TYPES.pdf);
  });

  it('returns null for unsupported or missing file types', () => {
    expect(getAttachmentType({ type: 'text/plain' })).toBeNull();
    expect(getAttachmentType({ type: '' })).toBeNull();
    expect(getAttachmentType(null)).toBeNull();
    expect(getAttachmentType(undefined)).toBeNull();
  });
});
