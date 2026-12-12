import { CHAT_API_ENDPOINT, CHAT_COPY } from '../constants/chat.js';

export async function sendChatMessage({ text, file }) {
  const formData = new FormData();
  if (text) formData.append('message', text);
  if (file) formData.append('file', file);

  const response = await fetch(CHAT_API_ENDPOINT, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json().catch(() => null);
  if (!data) {
    return { error: CHAT_COPY.serverErrorFallback };
  }

  return data;
}
