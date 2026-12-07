const Folder = require('../models/Folder');
const File = require('../models/File');
const { AppError } = require('../middleware/error.middleware');

/**
 * POST /api/folders
 * Creates a new folder owned by the authenticated user.
 */
const createFolder = async (req, res, next) => {
  try {
    const { name, parentId = null } = req.body;

    if (parentId) {
      const parent = await Folder.findOne({ _id: parentId, userId: req.user._id });
      if (!parent) {
        return next(new AppError('Parent folder not found.', 404));
      }
    }

    const folder = await Folder.create({
      userId: req.user._id,
      name,
      parentId: parentId || null,
    });

    res.status(201).json({
      success: true,
      message: 'Folder created successfully',
      folder,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/folders
 * Lists folders owned by the authenticated user with optional parentId and search filters.
 */
const getFolders = async (req, res, next) => {
  try {
    const { parentId, search } = req.query;
    const filter = { userId: req.user._id };

    if (parentId === 'root') {
      filter.parentId = null;
    } else if (parentId) {
      filter.parentId = parentId;
    }

    if (search) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    const folders = await Folder.find(filter).sort({ name: 1 });

    res.status(200).json({
      success: true,
      folders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/folders/:id
 * Renames a folder or moves it to another parent folder.
 */
const updateFolder = async (req, res, next) => {
  try {
    const { name, parentId } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;

    if (parentId !== undefined) {
      if (parentId && parentId === req.params.id) {
        return next(new AppError('A folder cannot be its own parent.', 400));
      }
      if (parentId) {
        const parent = await Folder.findOne({ _id: parentId, userId: req.user._id });
        if (!parent) {
          return next(new AppError('Target parent folder not found.', 404));
        }
      }
      updates.parentId = parentId || null;
    }

    const folder = await Folder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!folder) {
      return next(new AppError('Folder not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Folder updated successfully',
      folder,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/folders/:id
 * Deletes a folder and safely moves any contained files/subfolders to its parent (or root)
 * so no user files are lost.
 */
const deleteFolder = async (req, res, next) => {
  try {
    const folder = await Folder.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!folder) {
      return next(new AppError('Folder not found.', 404));
    }

    await Promise.all([
      File.updateMany(
        { userId: req.user._id, folderId: folder._id },
        { folderId: folder.parentId }
      ),
      Folder.updateMany(
        { userId: req.user._id, parentId: folder._id },
        { parentId: folder.parentId }
      ),
      folder.deleteOne(),
    ]);

    res.status(200).json({
      success: true,
      message: 'Folder deleted; contained items moved to parent',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createFolder,
  getFolders,
  updateFolder,
  deleteFolder,
};
