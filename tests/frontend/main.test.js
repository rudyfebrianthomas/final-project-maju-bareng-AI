// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initChatApp } from '../../public/js/main.js';
import { CHAT_COPY } from '../../public/js/constants/chat.js';

function renderChatDom() {
  document.body.innerHTML = `
    <button type="button" id="clearBtn">Reset</button>
    <div id="chatBox">
      <div class="message bot"><p>Greeting</p></div>
    </div>
    <div id="filePreview" style="display: none;">
      <img id="previewImg" src="" style="display: none;" />
      <span id="previewIcon" style="display: none;"></span>
      <span id="fileName"></span>
      <button type="button" id="cancelFileBtn">x</button>
    </div>
    <form id="chatForm">
      <input type="file" id="fileInput" />
      <textarea id="messageInput"></textarea>
      <button type="submit" id="sendBtn">Kirim</button>
    </form>
  `;
}

describe('initChatApp', () => {
  beforeEach(() => {
    renderChatDom();
  });

  it('ignores empty form submissions', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    initChatApp(document);

    document.getElementById('chatForm').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );

    expect(fetchMock).not.toHaveBeenCalled();
    expect(document.querySelectorAll('#chatBox .message')).toHaveLength(1);
  });

  it('submits message on Enter, disables send button, and displays bot reply', async () => {
    let resolveFetch;
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    initChatApp(document);

    const input = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatBox = document.getElementById('chatBox');

    input.value = 'Roadmap QA?';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(sendBtn.disabled).toBe(true);
    expect(input.value).toBe('');
    expect(chatBox.textContent).toContain(CHAT_COPY.loadingMessage);

    resolveFetch({
      json: async () => ({ reply: 'Pelajari testing dasar.' }),
    });

    await vi.waitFor(() => {
      expect(sendBtn.disabled).toBe(false);
    });

    expect(chatBox.textContent).toContain('Roadmap QA?');
    expect(chatBox.textContent).toContain('Pelajari testing dasar.');
  });

  it('shows network error when fetch rejects and resets on clear click', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')));

    initChatApp(document);

    const input = document.getElementById('messageInput');
    const chatBox = document.getElementById('chatBox');
    input.value = 'Halo';

    document.getElementById('chatForm').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );

    await vi.waitFor(() => {
      expect(chatBox.textContent).toContain(CHAT_COPY.networkError);
    });

    document.getElementById('clearBtn').click();
    expect(chatBox.innerHTML).toBe(CHAT_COPY.resetGreetingHtml);
  });
});
