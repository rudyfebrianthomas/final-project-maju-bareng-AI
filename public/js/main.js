import { CHAT_COPY, MAX_TEXTAREA_HEIGHT } from './constants/chat.js';
import { sendChatMessage } from './services/chatApi.js';
import { createFilePreviewController } from './components/filePreview.js';
import { createChatMessagesController } from './components/chatMessages.js';

export function initChatApp(doc = document) {
  const chatForm = doc.getElementById('chatForm');
  const messageInput = doc.getElementById('messageInput');
  const fileInput = doc.getElementById('fileInput');
  const chatBox = doc.getElementById('chatBox');
  const sendBtn = doc.getElementById('sendBtn');
  const clearBtn = doc.getElementById('clearBtn');

  if (!chatForm || !messageInput || !fileInput || !chatBox || !sendBtn || !clearBtn) {
    return null;
  }

  const filePreviewController = createFilePreviewController({
    fileInput,
    filePreview: doc.getElementById('filePreview'),
    previewImg: doc.getElementById('previewImg'),
    previewIcon: doc.getElementById('previewIcon'),
    fileName: doc.getElementById('fileName'),
    cancelFileBtn: doc.getElementById('cancelFileBtn'),
  });

  const chatMessages = createChatMessagesController(chatBox);

  messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = `${Math.min(
      messageInput.scrollHeight,
      MAX_TEXTAREA_HEIGHT
    )}px`;
  });

  messageInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      chatForm.requestSubmit();
    }
  });

  chatForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const text = messageInput.value.trim();
    const file = fileInput.files?.[0] || null;

    if (!text && !file) {
      return;
    }

    chatMessages.addMessage('user', text, file);

    messageInput.value = '';
    messageInput.style.height = 'auto';
    filePreviewController.reset();

    sendBtn.disabled = true;
    const loadingMessage = chatMessages.addMessage('bot', CHAT_COPY.loadingMessage);

    try {
      const data = await sendChatMessage({ text, file });
      chatMessages.updateBotReply(loadingMessage, data);
    } catch (error) {
      console.error('Error saat fetch chat:', error);
      chatMessages.updateBotNetworkError(loadingMessage, CHAT_COPY.networkError);
    } finally {
      sendBtn.disabled = false;
      messageInput.focus();
      chatMessages.scrollToBottom();
    }
  });

  clearBtn.addEventListener('click', () => {
    chatMessages.reset();
  });

  return { chatMessages, filePreviewController };
}

if (typeof document !== 'undefined' && document.getElementById('chatForm')) {
  initChatApp(document);
}
