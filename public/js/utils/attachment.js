import { ATTACHMENT_TYPES, MIME_TYPES } from '../constants/chat.js';

export function getAttachmentType(file) {
  const mimeType = file?.type;
  if (typeof mimeType !== 'string') {
    return null;
  }

  if (mimeType.startsWith(MIME_TYPES.imagePrefix)) {
    return ATTACHMENT_TYPES.image;
  }

  if (mimeType.startsWith(MIME_TYPES.audioPrefix)) {
    return ATTACHMENT_TYPES.audio;
  }

  if (mimeType === MIME_TYPES.pdf) {
    return ATTACHMENT_TYPES.pdf;
  }

  return null;
}
