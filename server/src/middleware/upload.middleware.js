const path = require('path');
const multer = require('multer');
const { AppError } = require('./error.middleware');

const PHOTO_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
]);

const PHOTO_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const DOCUMENT_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt']);

/**
 * Classifies an uploaded file into 'photo' or 'document', or returns null if unsupported.
 * Checks BOTH extension and MIME type to prevent spoofed file uploads.
 */
const classifyFile = (originalName, mimeType) => {
  const ext = path.extname(originalName).toLowerCase();

  if (PHOTO_EXTENSIONS.has(ext) && PHOTO_MIME_TYPES.has(mimeType)) {
    return { fileType: 'photo', extension: ext };
  }

  if (DOCUMENT_EXTENSIONS.has(ext) && DOCUMENT_MIME_TYPES.has(mimeType)) {
    return { fileType: 'document', extension: ext };
  }

  return null;
};

const maxFileSize = Number(process.env.MAX_FILE_SIZE_BYTES) || 10 * 1024 * 1024; // 10 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxFileSize,
    files: 10,
  },
  fileFilter: (req, file, cb) => {
    const classified = classifyFile(file.originalname, file.mimetype);
    if (!classified) {
      return cb(
        new AppError(
          `Unsupported file type (${file.originalname}). Allowed: JPG, JPEG, PNG, WEBP, PDF, DOC, DOCX, XLS, XLSX, TXT.`,
          400
        )
      );
    }
    cb(null, true);
  },
});

module.exports = { upload, classifyFile };
