const express = require('express');
const multer = require('multer');
const { uploadChatAttachment } = require('../middleware/upload');
const geminiService = require('../services/gemini');
const { ERROR_MESSAGES } = require('../constants/chat');

const chatRouter = express.Router();

function extractUploadedFile(req) {
  return req.file || (req.files && (req.files.file?.[0] || req.files.image?.[0]));
}

function handleUploadMiddleware(req, res, next) {
  uploadChatAttachment(req, res, (err) => {
    if (!err) {
      next();
      return;
    }

    if (err instanceof multer.MulterError) {
      const errorMessage =
        err.code === 'LIMIT_FILE_SIZE'
          ? ERROR_MESSAGES.fileTooLarge
          : err.message;
      res.status(400).json({ error: errorMessage });
      return;
    }

    res.status(400).json({ error: err.message || ERROR_MESSAGES.unsupportedFile });
  });
}

chatRouter.post('/', handleUploadMiddleware, async (req, res) => {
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
