const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middleware/auth.middleware');
const validateRequest = require('../middleware/validate.middleware');
const {
  createFolder,
  getFolders,
  updateFolder,
  deleteFolder,
} = require('../controllers/folder.controller');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Folder name must be 1-100 characters'),
    body('parentId').optional({ values: 'null' }).isMongoId().withMessage('Invalid parent folder ID'),
  ],
  validateRequest,
  createFolder
);

router.get('/', getFolders);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid folder ID'),
    body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Folder name must be 1-100 characters'),
    body('parentId').optional({ values: 'null' }).isMongoId().withMessage('Invalid parent folder ID'),
  ],
  validateRequest,
  updateFolder
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid folder ID')],
  validateRequest,
  deleteFolder
);

module.exports = router;
