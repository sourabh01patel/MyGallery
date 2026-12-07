const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middleware/auth.middleware');
const validateRequest = require('../middleware/validate.middleware');
const {
  createShareLink,
  getMyShareLinks,
  deleteShareLink,
  accessSharedFile,
  downloadSharedFile,
} = require('../controllers/share.controller');

const router = express.Router();

// Protected endpoints (manage user's own share links)
router.post(
  '/',
  protect,
  [
    body('fileId').isMongoId().withMessage('Valid fileId is required'),
    body('permission').optional().isIn(['view', 'download']).withMessage('Permission must be view or download'),
    body('expiresInHours').optional({ values: 'null' }).isFloat({ min: 0.1, max: 8760 }).withMessage('Invalid expiration hours'),
  ],
  validateRequest,
  createShareLink
);

router.get('/my-links', protect, getMyShareLinks);

router.delete(
  '/:id',
  protect,
  [param('id').isMongoId().withMessage('Invalid share link ID')],
  validateRequest,
  deleteShareLink
);

// Public endpoints (accessing a shared file via secure token)
router.get('/:token', accessSharedFile);
router.get('/:token/download', downloadSharedFile);

module.exports = router;
