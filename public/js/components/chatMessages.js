import {
  ATTACHMENT_TYPES,
  CHAT_COPY,
  ERROR_TEXT_COLOR,
  SCROLL_DELAY_MS,
} from '../constants/chat.js';
import { getAttachmentType } from '../utils/attachment.js';
import { formatMessageText } from '../utils/markdown.js';

function createAttachmentElement(file) {
  switch (getAttachmentType(file)) {
    case ATTACHMENT_TYPES.image: {
      const img = document.createElement('img');
      img.src = URL.createObjectURL(file);
      return img;
    }
    case ATTACHMENT_TYPES.audio: {
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.src = URL.createObjectURL(file);
      return audio;
    }
    case ATTACHMENT_TYPES.pdf: {
      const badge = document.createElement('div');
      badge.classList.add('message-file-badge');
      badge.textContent = `📄 ${file.name}`;
      return badge;
    }
    default:
      return null;
  }
}

export function createChatMessagesController(chatBox) {
  function scrollToBottom() {
    setTimeout(() => {
      chatBox.scrollTop = chatBox.scrollHeight;
    }, SCROLL_DELAY_MS);
  }

  function addMessage(sender, text, file = null) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender);

    if (file) {
      const attachmentEl = createAttachmentElement(file);
      if (attachmentEl) {
        messageDiv.appendChild(attachmentEl);
      }
    }

    if (text) {
      const contentDiv = document.createElement('div');
      contentDiv.classList.add('message-content');
      contentDiv.innerHTML = formatMessageText(text);
      messageDiv.appendChild(contentDiv);
    }

    chatBox.appendChild(messageDiv);
    scrollToBottom();
    return messageDiv;
  }

  function renderErrorParagraph(messageDiv, errorText) {
    const targetEl = messageDiv.querySelector('.message-content') || messageDiv;
    const errorParagraph = document.createElement('p');
    errorParagraph.style.color = ERROR_TEXT_COLOR;
    errorParagraph.textContent = errorText;
    targetEl.replaceChildren(errorParagraph);
    scrollToBottom();
  }

  function updateBotReply(messageDiv, data) {
    if (data.reply) {
      const targetEl = messageDiv.querySelector('.message-content') || messageDiv;
      targetEl.innerHTML = formatMessageText(data.reply);
      scrollToBottom();
      return;
    }

    renderErrorParagraph(messageDiv, data.error || CHAT_COPY.serverErrorFallback);
  }

  function updateBotNetworkError(messageDiv, errorText) {
    renderErrorParagraph(messageDiv, errorText);
  }

  function reset() {
    chatBox.innerHTML = CHAT_COPY.resetGreetingHtml;
  }

  return {
    addMessage,
    updateBotReply,
    updateBotNetworkError,
    scrollToBottom,
    reset,
  };
}
