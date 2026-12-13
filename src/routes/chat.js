const express = require('express');
const { handleChatUpload, extractUploadedFile } = require('../middleware/upload');
const geminiService = require('../services/gemini');
const { ERROR_MESSAGES } = require('../constants/chat');

const chatRouter = express.Router();

chatRouter.post('/', handleChatUpload, async (req, res) => {
  try {
    const message = typeof req.body?.message === 'string' ? req.body.message : '';
    const file = extractUploadedFile(req);

    if (!message.trim() && !file) {
      res.status(400).json({ error: ERROR_MESSAGES.emptyMessage });
      return;
    }

    const reply = await geminiService.generateChatReply({ message, file });
    res.json({ reply });
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: ERROR_MESSAGES.serverOrApiKey });
  }
});

module.exports = chatRouter;
