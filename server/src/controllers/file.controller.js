const { Readable } = require('stream');
const File = require('../models/File');
const Folder = require('../models/Folder');
const User = require('../models/User');
const { AppError } = require('../middleware/error.middleware');
const { classifyFile } = require('../middleware/upload.middleware');
const { uploadBufferToCloudinary } = require('../config/storage');
const { computeFileHash } = require('../utils/hash');

/**
 * POST /api/files/upload
 * Uploads 1 to 10 photos/documents, checks storage quota and duplicate SHA-256 hashes,
 * stores binaries in Cloudinary, and saves metadata in MongoDB.
 */
const uploadFiles = async (req, res, next) => {
  try {
    const incomingFiles = req.files && req.files.length > 0 ? req.files : req.file ? [req.file] : [];

    if (incomingFiles.length === 0) {
      return next(new AppError('Please select at least one file to upload.', 400));
    }

    const totalIncomingBytes = incomingFiles.reduce((sum, f) => sum + f.size, 0);
    if (req.user.storageUsed + totalIncomingBytes > req.user.storageQuota) {
      return next(new AppError('Storage quota exceeded. Delete unused files or free up trash.', 400));
    }

    const folderId = req.body.folderId || null;
    const uploaded = [];
    const duplicates = [];
    let addedBytes = 0;

    for (const file of incomingFiles) {
      const classified = classifyFile(file.originalname, file.mimetype);
      if (!classified) {
        return next(new AppError(`Unsupported file type: ${file.originalname}`, 400));
      }

      const fileHash = computeFileHash(file.buffer);

      // Duplicate check scoped strictly to the current user's active files
      const existing = await File.findOne({
        userId: req.user._id,
        fileHash,
        isDeleted: false,
      });

      if (existing) {
        duplicates.push({
          originalName: file.originalname,
          existingFileId: existing._id,
          existingFileName: existing.fileName,
        });
        continue;
      }

      const cloudResult = await uploadBufferToCloudinary(file.buffer, {
        userId: req.user._id,
        fileType: classified.fileType,
        originalName: file.originalname,
      });

      const savedFile = await File.create({
        userId: req.user._id,
        fileName: file.originalname,
        originalName: file.originalname,
        fileType: classified.fileType,
        mimeType: file.mimetype,
        extension: classified.extension,
        fileSize: file.size,
        fileUrl: cloudResult.fileUrl,
        storageKey: cloudResult.storageKey,
        resourceType: cloudResult.resourceType,
        folderId,
        fileHash,
      });

      uploaded.push(savedFile);
      addedBytes += file.size;
    }

    if (addedBytes > 0) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { storageUsed: addedBytes },
      });
    }

    res.status(201).json({
      success: true,
      message:
        uploaded.length > 0
          ? `${uploaded.length} file(s) uploaded successfully`
          : 'No new files uploaded (all selected files already exist in your vault)',
      uploaded,
      duplicates,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/files
 * Lists active (non-deleted) files owned by the authenticated user with
 * filtering, search, sorting, and pagination.
 */
const getFiles = async (req, res, next) => {
  try {
    const {
      fileType,
      folderId,
      search,
      extension,
      startDate,
      endDate,
      isFavorite,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {
      userId: req.user._id,
      isDeleted: false,
    };

    if (fileType && ['photo', 'document'].includes(fileType)) {
      filter.fileType = fileType;
    }

    if (folderId === 'root') {
      filter.folderId = null;
    } else if (folderId) {
      filter.folderId = folderId;
    }

    if (search) {
      filter.fileName = { $regex: search.trim(), $options: 'i' };
    }

    if (extension) {
      const normalizedExt = extension.startsWith('.')
        ? extension.toLowerCase()
        : `.${extension.toLowerCase()}`;
      filter.extension = normalizedExt;
    }

    if (isFavorite === 'true') {
      filter.isFavorite = true;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const allowedSortFields = new Set(['createdAt', 'fileSize', 'fileName']);
    const sortField = allowedSortFields.has(sortBy) ? sortBy : 'createdAt';
    const sortDirection = order === 'asc' ? 1 : -1;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [files, total] = await Promise.all([
      File.find(filter)
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(limitNum),
      File.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      files,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/files/:id
 * Returns a single file owned by the authenticated user.
 */
const getFileById = async (req, res, next) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!file) {
      return next(new AppError('File not found.', 404));
    }

    res.status(200).json({
      success: true,
      file,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/files/:id
 * Renames a file or moves it to another folder (ownership verified).
 */
const updateFile = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.fileName !== undefined) updates.fileName = req.body.fileName;
    if (req.body.folderId !== undefined) {
      if (req.body.folderId) {
        const targetFolder = await Folder.findOne({
          _id: req.body.folderId,
          userId: req.user._id,
        });
        if (!targetFolder) {
          return next(new AppError('Target folder not found.', 404));
        }
      }
      updates.folderId = req.body.folderId || null;
    }

    const file = await File.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, isDeleted: false },
      updates,
      { new: true, runValidators: true }
    );

    if (!file) {
      return next(new AppError('File not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'File updated successfully',
      file,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/files/:id
 * Soft-deletes a file (moves it to Recycle Bin).
 */
const softDeleteFile = async (req, res, next) => {
  try {
    const file = await File.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, isDeleted: false },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );

    if (!file) {
      return next(new AppError('File not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'File moved to Recycle Bin',
      file,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/files/:id/download
 * Streams the file from cloud storage as an attachment with its current fileName.
 */
const downloadFile = async (req, res, next) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isDeleted: false,
    });

    if (!file) {
      return next(new AppError('File not found.', 404));
    }

    const upstream = await fetch(file.fileUrl);
    if (!upstream.ok || !upstream.body) {
      return next(new AppError('Failed to fetch file from storage.', 502));
    }

    const safeName = file.fileName.replace(/["\r\n]/g, '_');
    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);

    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadFiles,
  getFiles,
  getFileById,
  updateFile,
  softDeleteFile,
  downloadFile,
};
