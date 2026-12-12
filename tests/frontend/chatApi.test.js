// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { sendChatMessage } from '../../public/js/services/chatApi.js';
import { CHAT_API_ENDPOINT, CHAT_COPY } from '../../public/js/constants/chat.js';

describe('sendChatMessage', () => {
  it('posts FormData with message and file and returns parsed JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue({ reply: 'Siap dibantu!' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const file = new File(['cv'], 'cv.pdf', { type: 'application/pdf' });
    const data = await sendChatMessage({ text: 'Review CV', file });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(CHAT_API_ENDPOINT);
    expect(options.method).toBe('POST');
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.body.get('message')).toBe('Review CV');
    expect(options.body.get('file')).toBe(file);
    expect(data).toEqual({ reply: 'Siap dibantu!' });
  });

  it('returns fallback error object when server response is not valid JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        json: vi.fn().mockRejectedValue(new SyntaxError('Unexpected token <')),
      })
    );

    const data = await sendChatMessage({ text: 'Halo', file: null });

    expect(data).toEqual({ error: CHAT_COPY.serverErrorFallback });
  });
});
