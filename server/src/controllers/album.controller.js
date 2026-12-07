const Album = require('../models/Album');
const File = require('../models/File');
const { AppError } = require('../middleware/error.middleware');

/**
 * POST /api/albums
 * Creates a new photo album for the authenticated user.
 */
const createAlbum = async (req, res, next) => {
  try {
    const { name, description = '' } = req.body;

    const album = await Album.create({
      userId: req.user._id,
      name,
      description,
    });

    res.status(201).json({
      success: true,
      message: 'Album created successfully',
      album,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/albums
 * Lists user's albums with optional search and populated active photo previews.
 */
const getAlbums = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.search) {
      filter.name = { $regex: req.query.search.trim(), $options: 'i' };
    }

    const albums = await Album.find(filter)
      .populate({
        path: 'photos',
        match: { isDeleted: false },
        select: 'fileName fileUrl fileSize createdAt',
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      albums,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/albums/:id
 * Returns a single album with all its active photos.
 */
const getAlbumById = async (req, res, next) => {
  try {
    const album = await Album.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate({
      path: 'photos',
      match: { isDeleted: false },
    });

    if (!album) {
      return next(new AppError('Album not found.', 404));
    }

    res.status(200).json({
      success: true,
      album,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/albums/:id
 * Updates album name or description.
 */
const updateAlbum = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.description !== undefined) updates.description = req.body.description;

    const album = await Album.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!album) {
      return next(new AppError('Album not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Album updated successfully',
      album,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/albums/:id
 * Deletes an album without deleting the underlying photo files.
 */
const deleteAlbum = async (req, res, next) => {
  try {
    const album = await Album.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!album) {
      return next(new AppError('Album not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Album deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/albums/:id/photos
 * Adds one or more user-owned photos to the album.
 */
const addPhotosToAlbum = async (req, res, next) => {
  try {
    const { photoIds } = req.body;

    // Verify all photoIds belong to this user, are photos, and are not deleted
    const validPhotos = await File.find({
      _id: { $in: photoIds },
      userId: req.user._id,
      fileType: 'photo',
      isDeleted: false,
    }).select('_id');

    if (validPhotos.length === 0) {
      return next(new AppError('No valid photos found to add.', 400));
    }

    const validIds = validPhotos.map((p) => p._id);

    const album = await Album.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $addToSet: { photos: { $each: validIds } } },
      { new: true }
    ).populate({ path: 'photos', match: { isDeleted: false } });

    if (!album) {
      return next(new AppError('Album not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: `${validIds.length} photo(s) added to album`,
      album,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/albums/:id/photos/:photoId
 * Removes a photo reference from an album.
 */
const removePhotoFromAlbum = async (req, res, next) => {
  try {
    const album = await Album.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $pull: { photos: req.params.photoId } },
      { new: true }
    ).populate({ path: 'photos', match: { isDeleted: false } });

    if (!album) {
      return next(new AppError('Album not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Photo removed from album',
      album,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAlbum,
  getAlbums,
  getAlbumById,
  updateAlbum,
  deleteAlbum,
  addPhotosToAlbum,
  removePhotoFromAlbum,
};
