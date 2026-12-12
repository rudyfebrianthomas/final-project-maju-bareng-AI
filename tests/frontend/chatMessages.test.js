// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createChatMessagesController } from '../../public/js/components/chatMessages.js';
import { CHAT_COPY } from '../../public/js/constants/chat.js';

describe('createChatMessagesController', () => {
  let chatBox;
  let controller;

  beforeEach(() => {
    chatBox = document.createElement('div');
    document.body.appendChild(chatBox);
    controller = createChatMessagesController(chatBox);
  });

  it('appends user messages with image, audio, or PDF attachments', () => {
    vi.spyOn(URL, 'createObjectURL')
      .mockReturnValueOnce('blob:img-1')
      .mockReturnValueOnce('blob:audio-1');

    const imgFile = new File(['img'], 'ui.png', { type: 'image/png' });
    const audioFile = new File(['aud'], 'voice.wav', { type: 'audio/wav' });
    const pdfFile = new File(['pdf'], 'cv.pdf', { type: 'application/pdf' });

    const imgMsg = controller.addMessage('user', 'Cek UI', imgFile);
    const audioMsg = controller.addMessage('user', '', audioFile);
    const pdfMsg = controller.addMessage('user', 'Review CV', pdfFile);

    expect(imgMsg.querySelector('img')?.src).toBe('blob:img-1');
    expect(imgMsg.querySelector('.message-content')?.textContent).toBe('Cek UI');

    expect(audioMsg.querySelector('audio')?.src).toBe('blob:audio-1');
    expect(audioMsg.querySelector('audio')?.controls).toBe(true);

    expect(pdfMsg.querySelector('.message-file-badge')?.textContent).toBe('📄 cv.pdf');
  });

  it('updates bot reply on success and renders red error message on failure', () => {
    const botMsg = controller.addMessage('bot', CHAT_COPY.loadingMessage);
    controller.updateBotReply(botMsg, { reply: '**Bagus!**' });

    expect(botMsg.querySelector('.message-content')?.innerHTML).toBe(
      '<strong>Bagus!</strong>'
    );

    controller.updateBotReply(botMsg, { error: 'Quota habis' });
    const errP = botMsg.querySelector('p');
    expect(errP?.textContent).toBe('Quota habis');
    expect(errP?.style.color).toBe('rgb(239, 68, 68)');
  });

  it('renders network error and resets chat box greeting', () => {
    const botMsg = controller.addMessage('bot', CHAT_COPY.loadingMessage);
    controller.updateBotNetworkError(botMsg, CHAT_COPY.networkError);

    expect(botMsg.querySelector('p')?.textContent).toBe(CHAT_COPY.networkError);

    controller.reset();
    expect(chatBox.innerHTML).toBe(CHAT_COPY.resetGreetingHtml);
  });
});
