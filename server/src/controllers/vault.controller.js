const File = require('../models/File');
const Album = require('../models/Album');
const ShareLink = require('../models/ShareLink');
const User = require('../models/User');
const { AppError } = require('../middleware/error.middleware');
const { deleteFromCloudinary } = require('../config/storage');

/**
 * GET /api/favorites
 * Lists all active favorite files owned by the authenticated user.
 */
const getFavorites = async (req, res, next) => {
  try {
    const files = await File.find({
      userId: req.user._id,
      isFavorite: true,
      isDeleted: false,
    }).sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      files,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/files/:id/favorite
 * Toggles the isFavorite flag on a user's active file.
 */
const toggleFavorite = async (req, res, next) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isDeleted: false,
    });

    if (!file) {
      return next(new AppError('File not found.', 404));
    }

    file.isFavorite = !file.isFavorite;
    await file.save();

    res.status(200).json({
      success: true,
      message: file.isFavorite ? 'Added to favorites' : 'Removed from favorites',
      file,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/trash
 * Lists all soft-deleted files in the user's Recycle Bin.
 */
const getTrash = async (req, res, next) => {
  try {
    const files = await File.find({
      userId: req.user._id,
      isDeleted: true,
    }).sort({ deletedAt: -1 });

    res.status(200).json({
      success: true,
      files,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/files/:id/restore
 * Restores a soft-deleted file from the Recycle Bin.
 */
const restoreFile = async (req, res, next) => {
  try {
    const file = await File.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, isDeleted: true },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );

    if (!file) {
      return next(new AppError('File not found in Recycle Bin.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'File restored successfully',
      file,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/files/:id/permanent
 * Permanently deletes a file from Cloudinary and MongoDB, cleans up Album/ShareLink
 * references, and reclaims the user's storageUsed quota.
 */
const permanentDeleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!file) {
      return next(new AppError('File not found.', 404));
    }

    // 1. Delete binary from Cloudinary first so we don't leave orphaned cloud files
    await deleteFromCloudinary(file.storageKey, file.resourceType);

    // 2. Clean up references in Albums and ShareLinks, then delete File doc
    await Promise.all([
      Album.updateMany({ userId: req.user._id }, { $pull: { photos: file._id } }),
      ShareLink.deleteMany({ fileId: file._id, userId: req.user._id }),
      file.deleteOne(),
    ]);

    // 3. Reclaim storageUsed safely (never go below 0)
    const newStorageUsed = Math.max(0, req.user.storageUsed - file.fileSize);
    await User.findByIdAndUpdate(req.user._id, { storageUsed: newStorageUsed });

    res.status(200).json({
      success: true,
      message: 'File permanently deleted',
      storageUsed: newStorageUsed,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/storage/analytics
 * Computes dashboard counts, storage breakdown by fileType and extension,
 * plus recent and favorite previews.
 */
const getStorageAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [typeBreakdown, extBreakdown, trashStats, recentFiles, favoriteFiles] = await Promise.all([
      File.aggregate([
        { $match: { userId, isDeleted: false } },
        {
          $group: {
            _id: '$fileType',
            count: { $sum: 1 },
            totalBytes: { $sum: '$fileSize' },
          },
        },
      ]),
      File.aggregate([
        { $match: { userId, isDeleted: false } },
        {
          $group: {
            _id: '$extension',
            count: { $sum: 1 },
            totalBytes: { $sum: '$fileSize' },
          },
        },
        { $sort: { totalBytes: -1 } },
      ]),
      File.aggregate([
        { $match: { userId, isDeleted: true } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            totalBytes: { $sum: '$fileSize' },
          },
        },
      ]),
      File.find({ userId, isDeleted: false }).sort({ createdAt: -1 }).limit(6),
      File.find({ userId, isDeleted: false, isFavorite: true }).sort({ updatedAt: -1 }).limit(6),
    ]);

    const photoStats = typeBreakdown.find((item) => item._id === 'photo') || { count: 0, totalBytes: 0 };
    const docStats = typeBreakdown.find((item) => item._id === 'document') || { count: 0, totalBytes: 0 };
    const trashSummary = trashStats[0] || { count: 0, totalBytes: 0 };

    const storageUsed = req.user.storageUsed;
    const storageQuota = req.user.storageQuota;

    res.status(200).json({
      success: true,
      analytics: {
        totalFiles: photoStats.count + docStats.count,
        totalPhotos: photoStats.count,
        totalDocuments: docStats.count,
        photosBytes: photoStats.totalBytes,
        documentsBytes: docStats.totalBytes,
        trashCount: trashSummary.count,
        trashBytes: trashSummary.totalBytes,
        storageUsed,
        storageQuota,
        availableStorage: Math.max(0, storageQuota - storageUsed),
        extensionBreakdown: extBreakdown.map((item) => ({
          extension: item._id,
          count: item.count,
          totalBytes: item.totalBytes,
        })),
        recentFiles,
        favoriteFiles,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFavorites,
  toggleFavorite,
  getTrash,
  restoreFile,
  permanentDeleteFile,
  getStorageAnalytics,
};
