const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middleware/auth.middleware');
const validateRequest = require('../middleware/validate.middleware');
const {
  createAlbum,
  getAlbums,
  getAlbumById,
  updateAlbum,
  deleteAlbum,
  addPhotosToAlbum,
  removePhotoFromAlbum,
} = require('../controllers/album.controller');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Album name must be 1-100 characters'),
    body('description').optional().trim().isLength({ max: 500 }).withMessage('Description max 500 chars'),
  ],
  validateRequest,
  createAlbum
);

router.get('/', getAlbums);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid album ID')],
  validateRequest,
  getAlbumById
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid album ID'),
    body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Album name must be 1-100 characters'),
    body('description').optional().trim().isLength({ max: 500 }).withMessage('Description max 500 chars'),
  ],
  validateRequest,
  updateAlbum
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid album ID')],
  validateRequest,
  deleteAlbum
);

router.post(
  '/:id/photos',
  [
    param('id').isMongoId().withMessage('Invalid album ID'),
    body('photoIds').isArray({ min: 1 }).withMessage('photoIds must be a non-empty array'),
    body('photoIds.*').isMongoId().withMessage('Each photoId must be a valid ID'),
  ],
  validateRequest,
  addPhotosToAlbum
);

router.delete(
  '/:id/photos/:photoId',
  [
    param('id').isMongoId().withMessage('Invalid album ID'),
    param('photoId').isMongoId().withMessage('Invalid photo ID'),
  ],
  validateRequest,
  removePhotoFromAlbum
);

module.exports = router;
