const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');
const validateRequest = require('../middleware/validate.middleware');
const {
  uploadFiles,
  getFiles,
  getFileById,
  updateFile,
  softDeleteFile,
  downloadFile,
} = require('../controllers/file.controller');
const {
  toggleFavorite,
  restoreFile,
  permanentDeleteFile,
} = require('../controllers/vault.controller');

const router = express.Router();

// Every /api/files route requires a valid JWT
router.use(protect);

router.post('/upload', upload.array('files', 10), uploadFiles);

router.get('/', getFiles);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid file ID')],
  validateRequest,
  getFileById
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid file ID'),
    body('fileName')
      .optional()
      .trim()
      .isLength({ min: 1, max: 255 })
      .withMessage('File name must be 1-255 characters'),
    body('folderId')
      .optional({ values: 'null' })
      .isMongoId()
      .withMessage('Invalid folder ID'),
  ],
  validateRequest,
  updateFile
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid file ID')],
  validateRequest,
  softDeleteFile
);

router.get(
  '/:id/download',
  [param('id').isMongoId().withMessage('Invalid file ID')],
  validateRequest,
  downloadFile
);

router.patch(
  '/:id/favorite',
  [param('id').isMongoId().withMessage('Invalid file ID')],
  validateRequest,
  toggleFavorite
);

router.patch(
  '/:id/restore',
  [param('id').isMongoId().withMessage('Invalid file ID')],
  validateRequest,
  restoreFile
);

router.delete(
  '/:id/permanent',
  [param('id').isMongoId().withMessage('Invalid file ID')],
  validateRequest,
  permanentDeleteFile
);

module.exports = router;
