const multer = require('multer');
const {
  MAX_FILE_SIZE_BYTES,
  UPLOAD_FIELD_NAMES,
  MIME_TYPES,
  ERROR_MESSAGES,
} = require('../constants/chat');

function isSupportedMimeType(mimetype) {
  return (
    typeof mimetype === 'string' &&
    (mimetype.startsWith(MIME_TYPES.imagePrefix) ||
      mimetype.startsWith(MIME_TYPES.audioPrefix) ||
      mimetype === MIME_TYPES.pdf)
  );
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (isSupportedMimeType(file.mimetype)) {
      cb(null, true);
      return;
    }

    cb(new Error(ERROR_MESSAGES.unsupportedFile));
  },
});

const uploadChatAttachment = upload.fields(
  UPLOAD_FIELD_NAMES.map((name) => ({ name, maxCount: 1 }))
);

function handleChatUpload(req, res, next) {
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

function extractUploadedFile(req) {
  if (req.file) return req.file;
  if (!req.files) return undefined;

  for (const fieldName of UPLOAD_FIELD_NAMES) {
    const file = req.files[fieldName]?.[0];
    if (file) return file;
  }

  return undefined;
}

module.exports = {
  uploadChatAttachment,
  handleChatUpload,
  extractUploadedFile,
  isSupportedMimeType,
};
